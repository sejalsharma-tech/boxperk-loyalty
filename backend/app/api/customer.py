from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.security import hash_box_code, normalize_box_code
from app.models.models import (
    AuditLog,
    BatchStatus,
    BoxCode,
    CodeStatus,
    ProductBatch,
    Redemption,
    RedemptionStatus,
    Reward,
    User,
)
from app.schemas.schemas import (
    ClaimHistoryItem,
    ClaimRequest,
    ClaimResponse,
    RedemptionOut,
    RewardOut,
)

router = APIRouter(prefix="/customer", tags=["Customer Rewards"])

MAX_FAILED_ATTEMPTS = 5
LOCKOUT_WINDOW_MINUTES = 15


def _record_audit(
    db: Session,
    ip_address: str,
    action: str,
    details: str,
    user_id: int | None = None,
):
    log = AuditLog(
        user_id=user_id,
        ip_address=ip_address,
        action=action,
        details=details,
    )
    db.add(log)
    db.commit()


@router.post("/claim", response_model=ClaimResponse)
def claim_box_code(
    payload: ClaimRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    client_ip = request.client.host if request.client else "unknown"
    window_start = datetime.now(timezone.utc) - timedelta(minutes=LOCKOUT_WINDOW_MINUTES)

    # 1. Anti-Brute-Force Check: block if >= 5 invalid attempts in last 15 mins
    recent_failures = (
        db.query(AuditLog)
        .filter(
            AuditLog.action == "CLAIM_INVALID",
            AuditLog.created_at >= window_start,
            or_(AuditLog.user_id == current_user.id, AuditLog.ip_address == client_ip),
        )
        .count()
    )
    if recent_failures >= MAX_FAILED_ATTEMPTS:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Too many invalid code attempts. Please try again in {LOCKOUT_WINDOW_MINUTES} minutes.",
        )

    normalized = normalize_box_code(payload.code)
    code_hash = hash_box_code(normalized)
    hint = normalized[-4:] if len(normalized) >= 4 else normalized

    # 2. Row-level lock (SELECT ... FOR UPDATE) prevents race-condition double claims
    box_code = (
        db.query(BoxCode)
        .filter(BoxCode.code_hash == code_hash)
        .with_for_update()
        .first()
    )

    if not box_code:
        _record_audit(
            db,
            ip_address=client_ip,
            action="CLAIM_INVALID",
            details=f"Non-existent code attempted (hint: ***{hint})",
            user_id=current_user.id,
        )
        raise HTTPException(status_code=404, detail="Invalid box code. Please check the code inside your package.")

    batch = db.query(ProductBatch).filter(ProductBatch.id == box_code.batch_id).first()

    if box_code.status == CodeStatus.VOID or (batch and batch.status == BatchStatus.VOID):
        _record_audit(
            db,
            ip_address=client_ip,
            action="CLAIM_VOID_ATTEMPT",
            details=f"Attempted claim on voided code ***{box_code.code_hint} (Batch {batch.batch_code})",
            user_id=current_user.id,
        )
        raise HTTPException(status_code=400, detail="This product batch has been voided by the manufacturer.")

    if box_code.status == CodeStatus.REDEEMED:
        _record_audit(
            db,
            ip_address=client_ip,
            action="CLAIM_DUPLICATE",
            details=f"Duplicate reuse attempt on code ***{box_code.code_hint} (Batch {batch.batch_code})",
            user_id=current_user.id,
        )
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This box code has already been redeemed. Each box can only be claimed once.",
        )

    # 3. Atomic state transition & points credit
    locked_user = db.query(User).filter(User.id == current_user.id).with_for_update().first()
    box_code.status = CodeStatus.REDEEMED
    box_code.redeemed_by_id = locked_user.id
    box_code.redeemed_at = datetime.now(timezone.utc)
    locked_user.points_balance += batch.points_value

    db.add(
        AuditLog(
            user_id=locked_user.id,
            ip_address=client_ip,
            action="CLAIM_SUCCESS",
            details=f"Claimed ***{box_code.code_hint} ({batch.batch_code}) for +{batch.points_value} pts",
        )
    )
    db.commit()
    db.refresh(locked_user)

    return ClaimResponse(
        message=f"Success! You earned {batch.points_value} points.",
        product_name=batch.product_name,
        batch_code=batch.batch_code,
        points_earned=batch.points_value,
        new_balance=locked_user.points_balance,
    )


@router.get("/claims", response_model=list[ClaimHistoryItem])
def get_my_claims(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(BoxCode, ProductBatch)
        .join(ProductBatch, BoxCode.batch_id == ProductBatch.id)
        .filter(BoxCode.redeemed_by_id == current_user.id)
        .order_by(BoxCode.redeemed_at.desc())
        .all()
    )
    return [
        ClaimHistoryItem(
            id=code.id,
            code_hint=code.code_hint,
            product_name=batch.product_name,
            batch_code=batch.batch_code,
            points_earned=batch.points_value,
            redeemed_at=code.redeemed_at,
        )
        for code, batch in rows
    ]


@router.get("/rewards", response_model=list[RewardOut])
def list_active_rewards(db: Session = Depends(get_db)):
    return db.query(Reward).filter(Reward.is_active.is_(True)).order_by(Reward.points_cost.asc()).all()


@router.post("/rewards/{reward_id}/redeem", response_model=RedemptionOut)
def redeem_reward(
    reward_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    locked_user = db.query(User).filter(User.id == current_user.id).with_for_update().first()
    locked_reward = db.query(Reward).filter(Reward.id == reward_id).with_for_update().first()

    if not locked_reward or not locked_reward.is_active:
        raise HTTPException(status_code=404, detail="Reward not available")
    if locked_reward.stock_quantity <= 0:
        raise HTTPException(status_code=400, detail="Reward is currently out of stock")
    if locked_user.points_balance < locked_reward.points_cost:
        raise HTTPException(status_code=400, detail="Insufficient points balance for this reward")

    locked_user.points_balance -= locked_reward.points_cost
    locked_reward.stock_quantity -= 1

    redemption = Redemption(
        user_id=locked_user.id,
        reward_id=locked_reward.id,
        points_spent=locked_reward.points_cost,
        status=RedemptionStatus.PENDING,
    )
    db.add(redemption)
    db.commit()
    db.refresh(redemption)

    return RedemptionOut(
        id=redemption.id,
        user_email=locked_user.email,
        user_name=locked_user.full_name,
        reward_title=locked_reward.title,
        points_spent=redemption.points_spent,
        status=redemption.status,
        created_at=redemption.created_at,
    )


@router.get("/redemptions", response_model=list[RedemptionOut])
def my_redemptions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Redemption, Reward)
        .join(Reward, Redemption.reward_id == Reward.id)
        .filter(Redemption.user_id == current_user.id)
        .order_by(Redemption.created_at.desc())
        .all()
    )
    return [
        RedemptionOut(
            id=r.id,
            user_email=current_user.email,
            user_name=current_user.full_name,
            reward_title=rw.title,
            points_spent=r.points_spent,
            status=r.status,
            created_at=r.created_at,
        )
        for r, rw in rows
    ]
