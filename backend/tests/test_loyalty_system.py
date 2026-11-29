from app.core.security import create_access_token, get_password_hash
from app.models.models import User, UserRole


def test_mint_batch_and_valid_claim(client, owner_headers, customer_headers):
    # 1. Owner generates a batch of 3 codes worth 250 pts each
    batch_res = client.post(
        "/api/owner/batches",
        json={
            "product_name": "Premium Cocoa Box",
            "sku": "COC-100",
            "points_value": 250,
            "quantity": 3,
        },
        headers=owner_headers,
    )
    assert batch_res.status_code == 201
    codes = batch_res.json()["generated_codes"]
    assert len(codes) == 3

    # 2. Customer claims the first box code (starting balance 50 + 250 = 300)
    claim_res = client.post(
        "/api/customer/claim",
        json={"code": codes[0]},
        headers=customer_headers,
    )
    assert claim_res.status_code == 200
    body = claim_res.json()
    assert body["points_earned"] == 250
    assert body["new_balance"] == 300


def test_prevent_duplicate_code_reuse_across_accounts(
    client, db_session, owner_headers, customer_headers
):
    batch_res = client.post(
        "/api/owner/batches",
        json={
            "product_name": "Single Use Tin",
            "sku": "TIN-01",
            "points_value": 100,
            "quantity": 1,
        },
        headers=owner_headers,
    )
    code = batch_res.json()["generated_codes"][0]

    # First claim succeeds
    first = client.post("/api/customer/claim", json={"code": code}, headers=customer_headers)
    assert first.status_code == 200

    # Second claim by same user fails with 409 Conflict
    second = client.post("/api/customer/claim", json={"code": code}, headers=customer_headers)
    assert second.status_code == 409

    # Third claim by a DIFFERENT user using lowercase/no-dash formatting also fails with 409
    attacker = User(
        email="attacker@test.io",
        full_name="Code Sharer",
        hashed_password=get_password_hash("Pass123!"),
        role=UserRole.CUSTOMER,
        points_balance=0,
    )
    db_session.add(attacker)
    db_session.commit()
    attacker_headers = {
        "Authorization": f"Bearer {create_access_token(attacker.email, UserRole.CUSTOMER.value)}"
    }

    normalized_variant = code.replace("-", "").lower()
    third = client.post(
        "/api/customer/claim",
        json={"code": normalized_variant},
        headers=attacker_headers,
    )
    assert third.status_code == 409

    # Owner audit log recorded CLAIM_DUPLICATE events
    logs_res = client.get("/api/owner/audit-logs", headers=owner_headers)
    actions = [entry["action"] for entry in logs_res.json()]
    assert actions.count("CLAIM_DUPLICATE") == 2


def test_voided_batch_blocks_unclaimed_codes(client, owner_headers, customer_headers):
    batch_res = client.post(
        "/api/owner/batches",
        json={
            "product_name": "Stolen Transit Pallet",
            "sku": "STL-99",
            "points_value": 500,
            "quantity": 2,
        },
        headers=owner_headers,
    )
    batch_id = batch_res.json()["batch"]["id"]
    code = batch_res.json()["generated_codes"][0]

    # Owner voids batch
    void_res = client.post(f"/api/owner/batches/{batch_id}/void", headers=owner_headers)
    assert void_res.status_code == 200
    assert void_res.json()["status"] == "VOID"

    # Customer tries to claim a code from the voided batch
    claim_res = client.post("/api/customer/claim", json={"code": code}, headers=customer_headers)
    assert claim_res.status_code == 400
    assert "voided" in claim_res.json()["detail"].lower()


def test_brute_force_rate_limiting(client, customer_headers):
    # 5 invalid guesses return 404
    for i in range(5):
        res = client.post(
            "/api/customer/claim",
            json={"code": f"FAKE-CODE-000{i}"},
            headers=customer_headers,
        )
        assert res.status_code == 404

    # 6th attempt within 15-minute window is blocked with 429 Too Many Requests
    blocked = client.post(
        "/api/customer/claim",
        json={"code": "FAKE-CODE-9999"},
        headers=customer_headers,
    )
    assert blocked.status_code == 429


def test_reward_redemption_and_owner_fulfillment(
    client, owner_headers, customer_headers, sample_reward
):
    # Customer starts with 50 pts; reward costs 200 pts -> fails
    fail_res = client.post(
        f"/api/customer/rewards/{sample_reward.id}/redeem",
        headers=customer_headers,
    )
    assert fail_res.status_code == 400

    # Mint & claim a 200-pt box (balance becomes 250)
    batch_res = client.post(
        "/api/owner/batches",
        json={"product_name": "Tea Box", "sku": "TEA-1", "points_value": 200, "quantity": 1},
        headers=owner_headers,
    )
    code = batch_res.json()["generated_codes"][0]
    client.post("/api/customer/claim", json={"code": code}, headers=customer_headers)

    # Now redemption succeeds (250 - 200 = 50 pts left, stock drops from 2 to 1)
    ok_res = client.post(
        f"/api/customer/rewards/{sample_reward.id}/redeem",
        headers=customer_headers,
    )
    assert ok_res.status_code == 200
    redemption_id = ok_res.json()["id"]
    assert ok_res.json()["status"] == "PENDING"

    # Owner fulfills the redemption
    fulfill_res = client.patch(
        f"/api/owner/redemptions/{redemption_id}",
        json={"status": "FULFILLED"},
        headers=owner_headers,
    )
    assert fulfill_res.status_code == 200
    assert fulfill_res.json()["status"] == "FULFILLED"


def test_customer_cannot_access_owner_routes(client, customer_headers):
    res = client.get("/api/owner/analytics", headers=customer_headers)
    assert res.status_code == 403
