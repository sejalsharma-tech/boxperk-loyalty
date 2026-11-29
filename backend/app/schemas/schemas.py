from datetime import datetime
from pydantic import BaseModel, EmailStr, Field
from app.models.models import BatchStatus, CodeStatus, RedemptionStatus, UserRole


# --- Auth & User ---
class UserCreate(BaseModel):
    email: EmailStr
    full_name: str = Field(..., min_length=2, max_length=150)
    password: str = Field(..., min_length=6, max_length=100)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    role: UserRole
    points_balance: int
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --- Batches & Box Codes ---
class BatchCreate(BaseModel):
    product_name: str = Field(..., min_length=2, max_length=200)
    sku: str = Field(..., min_length=2, max_length=64)
    points_value: int = Field(..., ge=10, le=10000)
    quantity: int = Field(..., ge=1, le=500)


class BatchOut(BaseModel):
    id: int
    batch_code: str
    product_name: str
    sku: str
    points_value: int
    quantity: int
    status: BatchStatus
    redeemed_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True


class BatchCreatedResponse(BaseModel):
    batch: BatchOut
    generated_codes: list[str]  # Returned once for factory printing


# --- Claiming ---
class ClaimRequest(BaseModel):
    code: str = Field(..., min_length=6, max_length=32)


class ClaimResponse(BaseModel):
    message: str
    product_name: str
    batch_code: str
    points_earned: int
    new_balance: int


class ClaimHistoryItem(BaseModel):
    id: int
    code_hint: str
    product_name: str
    batch_code: str
    points_earned: int
    redeemed_at: datetime


# --- Rewards & Redemptions ---
class RewardCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=150)
    description: str | None = None
    points_cost: int = Field(..., ge=10)
    stock_quantity: int = Field(..., ge=1)


class RewardOut(BaseModel):
    id: int
    title: str
    description: str | None
    points_cost: int
    stock_quantity: int
    is_active: bool

    class Config:
        from_attributes = True


class RedemptionOut(BaseModel):
    id: int
    user_email: str
    user_name: str
    reward_title: str
    points_spent: int
    status: RedemptionStatus
    created_at: datetime


class RedemptionStatusUpdate(BaseModel):
    status: RedemptionStatus


# --- Owner Monitoring & Audit ---
class AuditLogOut(BaseModel):
    id: int
    user_id: int | None
    ip_address: str
    action: str
    details: str | None
    created_at: datetime

    class Config:
        from_attributes = True


class OwnerAnalyticsOut(BaseModel):
    total_codes_issued: int
    total_codes_redeemed: int
    total_codes_voided: int
    redemption_rate_percent: float
    total_points_circulating: int
    pending_redemptions: int
    fraud_alerts_24h: int
