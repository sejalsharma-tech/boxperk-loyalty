import enum
from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from app.core.database import Base


class UserRole(str, enum.Enum):
    CUSTOMER = "CUSTOMER"
    OWNER = "OWNER"


class BatchStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    VOID = "VOID"


class CodeStatus(str, enum.Enum):
    UNCLAIMED = "UNCLAIMED"
    REDEEMED = "REDEEMED"
    VOID = "VOID"


class RedemptionStatus(str, enum.Enum):
    PENDING = "PENDING"
    FULFILLED = "FULFILLED"
    REJECTED = "REJECTED"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(150), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), default=UserRole.CUSTOMER, nullable=False)
    points_balance = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    claimed_codes = relationship("BoxCode", back_populates="redeemed_by_user")
    redemptions = relationship("Redemption", back_populates="user")


class ProductBatch(Base):
    __tablename__ = "product_batches"

    id = Column(Integer, primary_key=True, index=True)
    batch_code = Column(String(64), unique=True, index=True, nullable=False)
    product_name = Column(String(200), nullable=False)
    sku = Column(String(64), index=True, nullable=False)
    points_value = Column(Integer, nullable=False)
    quantity = Column(Integer, nullable=False)
    status = Column(Enum(BatchStatus), default=BatchStatus.ACTIVE, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    codes = relationship("BoxCode", back_populates="batch", cascade="all, delete-orphan")


class BoxCode(Base):
    __tablename__ = "box_codes"

    id = Column(Integer, primary_key=True, index=True)
    batch_id = Column(Integer, ForeignKey("product_batches.id", ondelete="CASCADE"), nullable=False)
    code_hash = Column(String(64), unique=True, index=True, nullable=False)
    code_hint = Column(String(8), nullable=False)  # Last 4 chars for owner lookup
    status = Column(Enum(CodeStatus), default=CodeStatus.UNCLAIMED, index=True, nullable=False)
    redeemed_by_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    redeemed_at = Column(DateTime, nullable=True)

    batch = relationship("ProductBatch", back_populates="codes")
    redeemed_by_user = relationship("User", back_populates="claimed_codes")


class Reward(Base):
    __tablename__ = "rewards"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    description = Column(Text, nullable=True)
    points_cost = Column(Integer, nullable=False)
    stock_quantity = Column(Integer, default=100, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    redemptions = relationship("Redemption", back_populates="reward")


class Redemption(Base):
    __tablename__ = "redemptions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    reward_id = Column(Integer, ForeignKey("rewards.id", ondelete="CASCADE"), nullable=False)
    points_spent = Column(Integer, nullable=False)
    status = Column(Enum(RedemptionStatus), default=RedemptionStatus.PENDING, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    user = relationship("User", back_populates="redemptions")
    reward = relationship("Reward", back_populates="redemptions")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    ip_address = Column(String(45), index=True, nullable=False)
    action = Column(String(50), index=True, nullable=False)  # CLAIM_SUCCESS, CLAIM_DUPLICATE, CLAIM_INVALID, BATCH_VOIDED
    details = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True, nullable=False)
