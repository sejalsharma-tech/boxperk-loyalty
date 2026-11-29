from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import auth, customer, owner
from app.core.config import settings
from app.core.database import SessionLocal
from app.core.security import (
    generate_raw_box_code,
    get_password_hash,
    hash_box_code,
    normalize_box_code,
)
from app.models.models import (
    BatchStatus,
    BoxCode,
    CodeStatus,
    ProductBatch,
    Reward,
    User,
    UserRole,
)


def seed_initial_data():
    db = SessionLocal()
    try:
        # 1. Seed Factory Operations Owner Account
        if not db.query(User).filter(User.email == "operations@boxperk.in").first():
            db.add(
                User(
                    email="operations@boxperk.in",
                    full_name="Rajeshwari Nair (Plant Head)",
                    hashed_password=get_password_hash("PlantOps@2026"),
                    role=UserRole.OWNER,
                    points_balance=0,
                )
            )

        # 2. Seed Production Reward Catalog (Priced in INR ₹)
        if db.query(Reward).count() == 0:
            db.add_all(
                [
                    Reward(
                        title="₹500 Direct Order Cashback Voucher",
                        description="Instant ₹500 credit redeemable against your next direct factory box purchase.",
                        points_cost=250,
                        stock_quantity=100,
                    ),
                    Reward(
                        title="₹1,499 Matte Aubergine Insulated Flask",
                        description="Double-walled 750ml stainless steel vacuum flask with engraved factory crest.",
                        points_cost=600,
                        stock_quantity=40,
                    ),
                    Reward(
                        title="₹3,500 Executive Artisan Reserve Hamper",
                        description="Curated priority box featuring full-size flagship batches and limited seasonal releases.",
                        points_cost=1200,
                        stock_quantity=15,
                    ),
                ]
            )

        # 3. Seed Initial Production Batch (Cryptographic codes only)
        if db.query(ProductBatch).count() == 0:
            batch = ProductBatch(
                batch_code="BCH-SLK500-202611",
                product_name="Single-Origin Estate Filter Coffee (500g Box)",
                sku="SLK-500",
                points_value=250,
                quantity=10,
                status=BatchStatus.ACTIVE,
            )
            db.add(batch)
            db.flush()

            for _ in range(10):
                raw = generate_raw_box_code()
                norm = normalize_box_code(raw)
                db.add(
                    BoxCode(
                        batch_id=batch.id,
                        code_hash=hash_box_code(raw),
                        code_hint=norm[-4:],
                        status=CodeStatus.UNCLAIMED,
                    )
                )

        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    seed_initial_data()
    yield


app = FastAPI(
    title="BoxPerk Enterprise Loyalty API",
    version="1.0.0",
    lifespan=lifespan,
)

origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(customer.router, prefix="/api")
app.include_router(owner.router, prefix="/api")


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "boxperk-enterprise-api"}
