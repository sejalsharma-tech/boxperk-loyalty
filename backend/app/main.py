from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import auth, customer, owner
from app.core.config import settings
from app.core.database import SessionLocal
from app.core.security import get_password_hash, hash_box_code, normalize_box_code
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
        # 1. Seed Factory Owner & Demo Customer
        if not db.query(User).filter(User.email == "owner@boxperk.io").first():
            db.add(
                User(
                    email="owner@boxperk.io",
                    full_name="Factory Operations Lead",
                    hashed_password=get_password_hash("Owner123!"),
                    role=UserRole.OWNER,
                    points_balance=0,
                )
            )
        if not db.query(User).filter(User.email == "customer@boxperk.io").first():
            db.add(
                User(
                    email="customer@boxperk.io",
                    full_name="Aarav Mehta",
                    hashed_password=get_password_hash("Customer123!"),
                    role=UserRole.CUSTOMER,
                    points_balance=150,
                )
            )

        # 2. Seed Reward Catalog
        if db.query(Reward).count() == 0:
            db.add_all(
                [
                    Reward(
                        title="$10 Factory Direct Voucher",
                        description="Instant discount code redeemable on your next direct order.",
                        points_cost=200,
                        stock_quantity=50,
                    ),
                    Reward(
                        title="Limited Edition Insulated Flask",
                        description="Matte Aubergine stainless steel bottle shipped to your door.",
                        points_cost=500,
                        stock_quantity=25,
                    ),
                    Reward(
                        title="VIP Factory Sample Box",
                        description="Curated mystery box of upcoming seasonal product releases.",
                        points_cost=1000,
                        stock_quantity=10,
                    ),
                ]
            )

        # 3. Seed Starter Demo Batch with 3 known codes for testing/live demo
        if db.query(ProductBatch).count() == 0:
            starter_codes = ["DEMO-BOX1-1001", "DEMO-BOX2-1002", "DEMO-BOX3-1003"]
            batch = ProductBatch(
                batch_code="BCH-STARTER-2026",
                product_name="Artisan Roast Coffee Box (500g)",
                sku="ARC-500",
                points_value=250,
                quantity=len(starter_codes),
                status=BatchStatus.ACTIVE,
            )
            db.add(batch)
            db.flush()

            for raw in starter_codes:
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
    title="BoxPerk Customer Loyalty API",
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
    return {"status": "ok", "service": "boxperk-api"}
