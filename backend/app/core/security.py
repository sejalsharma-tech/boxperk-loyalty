import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt
from passlib.context import CryptContext
from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Ambiguity-free alphabet (excludes 0, O, 1, I, L) for clean laser printing on boxes
ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(subject: str, role: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode = {"sub": subject, "role": role, "exp": expire}
    return jwt.encode(to_encode, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_access_token(token: str) -> dict | None:
    try:
        return jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
    except JWTError:
        return None


def normalize_box_code(raw_code: str) -> str:
    """Strip spaces/dashes and uppercase so manual typing and QR scans match identically."""
    return "".join(ch for ch in raw_code.upper().strip() if ch.isalnum())


def hash_box_code(raw_code: str) -> str:
    normalized = normalize_box_code(raw_code)
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()


def generate_raw_box_code() -> str:
    """Generate a 12-char cryptographic code formatted as XXXX-XXXX-XXXX (~60 bits entropy)."""
    chars = [secrets.choice(ALPHABET) for _ in range(12)]
    return f"{''.join(chars[0:4])}-{''.join(chars[4:8])}-{''.join(chars[8:12])}"
