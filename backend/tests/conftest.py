import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Point tests to isolated MySQL test database
TEST_DATABASE_URL = os.getenv(
    "TEST_DATABASE_URL",
    "mysql+pymysql://root@127.0.0.1:3306/boxperk_test_db",
)

engine = create_engine(TEST_DATABASE_URL, pool_pre_ping=True)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

from app.core.database import Base, get_db  # noqa: E402
from app.core.security import create_access_token, get_password_hash  # noqa: E402
from app.main import app  # noqa: E402
from app.models.models import Reward, User, UserRole  # noqa: E402


@pytest.fixture(autouse=True)
def setup_test_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def db_session():
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def owner_headers(db_session):
    owner = User(
        email="owner@test.io",
        full_name="Test Factory Owner",
        hashed_password=get_password_hash("Owner123!"),
        role=UserRole.OWNER,
        points_balance=0,
    )
    db_session.add(owner)
    db_session.commit()
    token = create_access_token(subject=owner.email, role=owner.role.value)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def customer_headers(db_session):
    customer = User(
        email="buyer@test.io",
        full_name="Test Buyer",
        hashed_password=get_password_hash("Buyer123!"),
        role=UserRole.CUSTOMER,
        points_balance=50,
    )
    db_session.add(customer)
    db_session.commit()
    token = create_access_token(subject=customer.email, role=customer.role.value)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def sample_reward(db_session):
    reward = Reward(
        title="Factory Espresso Mug",
        description="Ceramic mug",
        points_cost=200,
        stock_quantity=2,
        is_active=True,
    )
    db_session.add(reward)
    db_session.commit()
    db_session.refresh(reward)
    return reward
