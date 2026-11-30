from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.api.deps import require_owner
from app.core.database import get_db
from app.core.security import generate_raw_box_code, hash_box_code, normalize_box_code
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
    UserRole,
)
from app.schemas.schemas import (
    AuditLogOut,
    BatchCreate,
    BatchCreatedResponse,
    BatchOut,
    OwnerAnalyticsOut,
    RedemptionOut,
    RedemptionStatusUpdate,
    RewardCreate,
    RewardOut,
)

router = APIRouter(prefix="/owner", tags=["Factory Owner Console"])


@router.get("/analytics", response_model=OwnerAnalyticsOut)
def get_owner_analytics(
    _: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    total_issued = db.query(BoxCode).count()
    total_redeemed = db.query(BoxCode).filter(BoxCode.status == CodeStatus.REDEEMED).count()
    total_voided = db.query(BoxCode).filter(BoxCode.status == CodeStatus.VOID).count()
    rate = round((total_redeemed / total_issued * 100), 1) if total_issued > 0 else 0.0

    circulating = (
        db.query(func.coalesce(func.sum(User.points_balance), 0))
        .filter(User.role == UserRole.CUSTOMER)
        .scalar()
    )
    pending_redemptions = (
        db.query(Redemption).filter(Redemption.status == RedemptionStatus.PENDING).count()
    )

    since_24h = datetime.now(timezone.utc) - timedelta(hours=24)
    fraud_alerts = (
        db.query(AuditLog)
        .filter(
            AuditLog.created_at >= since_24h,
            AuditLog.action.in_(["CLAIM_DUPLICATE", "CLAIM_INVALID", "CLAIM_VOID_ATTEMPT"]),
        )
        .count()
    )

    return OwnerAnalyticsOut(
        total_codes_issued=total_issued,
        total_codes_redeemed=total_redeemed,
        total_codes_voided=total_voided,
        redemption_rate_percent=rate,
        total_points_circulating=int(circulating or 0),
        pending_redemptions=pending_redemptions,
        fraud_alerts_24h=fraud_alerts,
    )


@router.post("/batches", response_model=BatchCreatedResponse, status_code=status.HTTP_201_CREATED)
def create_product_batch(
    payload: BatchCreate,
    request: Request,
    owner: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    timestamp_tag = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
    batch_code = f"BCH-{payload.sku.upper()}-{timestamp_tag}"

    batch = ProductBatch(
        batch_code=batch_code,
        product_name=payload.product_name.strip(),
        sku=payload.sku.upper().strip(),
        points_value=payload.points_value,
        quantity=payload.quantity,
        status=BatchStatus.ACTIVE,
    )
    db.add(batch)
    db.flush()

    raw_codes: list[str] = []
    seen_hashes: set[str] = set()

    while len(raw_codes) < payload.quantity:
        candidate = generate_raw_box_code()
        c_hash = hash_box_code(candidate)
        if c_hash in seen_hashes:
            continue
        seen_hashes.add(c_hash)
        normalized = normalize_box_code(candidate)
        raw_codes.append(candidate)
        db.add(
            BoxCode(
                batch_id=batch.id,
                code_hash=c_hash,
                code_hint=normalized[-4:],
                status=CodeStatus.UNCLAIMED,
            )
        )

    client_ip = request.client.host if request.client else "unknown"
    db.add(
        AuditLog(
            user_id=owner.id,
            ip_address=client_ip,
            action="BATCH_CREATED",
            details=f"Generated {payload.quantity} codes for {batch_code} ({payload.points_value} pts/box)",
        )
    )
    db.commit()
    db.refresh(batch)

    batch_out = BatchOut(
        id=batch.id,
        batch_code=batch.batch_code,
        product_name=batch.product_name,
        sku=batch.sku,
        points_value=batch.points_value,
        quantity=batch.quantity,
        status=batch.status,
        redeemed_count=0,
        created_at=batch.created_at,
    )
    return BatchCreatedResponse(batch=batch_out, generated_codes=raw_codes)


@router.get("/batches", response_model=list[BatchOut])
def list_batches(
    _: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    batches = db.query(ProductBatch).order_by(ProductBatch.created_at.desc()).all()
    results = []
    for b in batches:
        redeemed_count = (
            db.query(BoxCode)
            .filter(BoxCode.batch_id == b.id, BoxCode.status == CodeStatus.REDEEMED)
            .count()
        )
        results.append(
            BatchOut(
                id=b.id,
                batch_code=b.batch_code,
                product_name=b.product_name,
                sku=b.sku,
                points_value=b.points_value,
                quantity=b.quantity,
                status=b.status,
                redeemed_count=redeemed_count,
                created_at=b.created_at,
            )
        )
    return results


@router.post("/batches/{batch_id}/void", response_model=BatchOut)
def void_batch(
    batch_id: int,
    request: Request,
    owner: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    batch = db.query(ProductBatch).filter(ProductBatch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")

    batch.status = BatchStatus.VOID
    db.query(BoxCode).filter(
        BoxCode.batch_id == batch.id,
        BoxCode.status == CodeStatus.UNCLAIMED,
    ).update({"status": CodeStatus.VOID})

    client_ip = request.client.host if request.client else "unknown"
    db.add(
        AuditLog(
            user_id=owner.id,
            ip_address=client_ip,
            action="BATCH_VOIDED",
            details=f"Owner voided batch {batch.batch_code} (all unclaimed codes invalidated)",
        )
    )
    db.commit()
    db.refresh(batch)

    redeemed_count = (
        db.query(BoxCode)
        .filter(BoxCode.batch_id == batch.id, BoxCode.status == CodeStatus.REDEEMED)
        .count()
    )
    return BatchOut(
        id=batch.id,
        batch_code=batch.batch_code,
        product_name=batch.product_name,
        sku=batch.sku,
        points_value=batch.points_value,
        quantity=batch.quantity,
        status=batch.status,
        redeemed_count=redeemed_count,
        created_at=batch.created_at,
    )


@router.get("/rewards", response_model=list[RewardOut])
def owner_list_rewards(
    _: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    return db.query(Reward).order_by(Reward.created_at.desc()).all()


@router.post("/rewards", response_model=RewardOut, status_code=status.HTTP_201_CREATED)
def owner_create_reward(
    payload: RewardCreate,
    _: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    reward = Reward(
        title=payload.title.strip(),
        description=payload.description,
        points_cost=payload.points_cost,
        stock_quantity=payload.stock_quantity,
        is_active=True,
    )
    db.add(reward)
    db.commit()
    db.refresh(reward)
    return reward


@router.get("/redemptions", response_model=list[RedemptionOut])
def owner_list_redemptions(
    _: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Redemption, User, Reward)
        .join(User, Redemption.user_id == User.id)
        .join(Reward, Redemption.reward_id == Reward.id)
        .order_by(Redemption.created_at.desc())
        .all()
    )
    return [
        RedemptionOut(
            id=r.id,
            user_email=u.email,
            user_name=u.full_name,
            reward_title=rw.title,
            points_spent=r.points_spent,
            status=r.status,
            created_at=r.created_at,
        )
        for r, u, rw in rows
    ]


@router.patch("/redemptions/{redemption_id}", response_model=RedemptionOut)
def update_redemption_status(
    redemption_id: int,
    payload: RedemptionStatusUpdate,
    _: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    row = (
        db.query(Redemption, User, Reward)
        .join(User, Redemption.user_id == User.id)
        .join(Reward, Redemption.reward_id == Reward.id)
        .filter(Redemption.id == redemption_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Redemption not found")

    redemption, user, reward = row

    # Refund points & stock if owner rejects a previously pending redemption
    if redemption.status == RedemptionStatus.PENDING and payload.status == RedemptionStatus.REJECTED:
        user.points_balance += redemption.points_spent
        reward.stock_quantity += 1

    redemption.status = payload.status
    db.commit()
    db.refresh(redemption)

    return RedemptionOut(
        id=redemption.id,
        user_email=user.email,
        user_name=user.full_name,
        reward_title=reward.title,
        points_spent=redemption.points_spent,
        status=redemption.status,
        created_at=redemption.created_at,
    )


@router.get("/audit-logs", response_model=list[AuditLogOut])
def get_audit_logs(
    limit: int = 40,
    _: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    return db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit).all()


@router.get("/customers")
def list_customer_activity(
    owner: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    from app.models.models import AuditLog, User, UserRole
    customers = db.query(User).filter(User.role == UserRole.CUSTOMER).order_by(User.id.desc()).all()
    results = []
    for c in customers:
        last_login = (
            db.query(AuditLog)
            .filter(AuditLog.user_id == c.id, AuditLog.action.in_(["USER_LOGIN", "USER_REGISTER"]))
            .order_by(AuditLog.created_at.desc())
            .first()
        )
        fraud_count = (
            db.query(AuditLog)
            .filter(
                AuditLog.user_id == c.id,
                AuditLog.action.in_(["CLAIM_DUPLICATE", "CLAIM_INVALID", "CLAIM_VOID_ATTEMPT", "CLAIM_RATE_LIMITED"]),
            )
            .count()
        )
        results.append({
            "id": c.id,
            "full_name": c.full_name,
            "email": c.email,
            "points_balance": c.points_balance,
            "last_login_at": last_login.created_at if last_login else c.created_at,
            "last_ip": last_login.ip_address if last_login else "127.0.0.1",
            "fraud_attempts": fraud_count,
        })
    return results
