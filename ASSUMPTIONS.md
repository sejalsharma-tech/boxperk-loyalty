# Project Assumptions — Khulja Reward (`boxperk-loyalty`)

1. **Single-Use Packaging Serials:** Every physical bottle carton contains one unique 12-character alphanumeric code printed beneath the lid seal. Once claimed by a verified customer, the serial is permanently locked (`is_redeemed = True`) to prevent duplicate or shared-code abuse.
2. **Cryptographic Code Storage:** Raw 12-character codes are never stored in plaintext inside the database; they are hashed with SHA-256 (`code_hash`) alongside a 4-character suffix (`code_hint`) for customer receipt display.
3. **Currency & Valuation Standard:** All monetary values, cashback vouchers, and physical bottle rewards are localized to Indian Rupees (`₹ INR`), where `1 Loyalty Point = ₹2.00` in catalog value.
4. **Tier Progression Thresholds:** Membership tiers are calculated automatically from cumulative verified box points:
   - **Silver Member:** `0 - 999 pts`
   - **Gold Member:** `1,000 - 2,499 pts`
   - **Platinum VIP:** `2,500+ pts`
5. **Fulfillment & Point Escrowing:** Redeeming a reward immediately deducts points from the customer balance and places the order in `PENDING` (`Preparing`) status. If Factory Operations declines an order (`REJECTED`), the exact points spent are automatically refunded to the customer wallet.
6. **Security Auditing Scope:** Every authentication event (`USER_LOGIN`, `USER_REGISTER`) and failed or suspicious claim attempt (`CLAIM_DUPLICATE`, `CLAIM_INVALID`, `CLAIM_VOID_ATTEMPT`, `CLAIM_RATE_LIMITED`) captures the exact user email, UTC timestamp, and client IP address for factory auditing.
