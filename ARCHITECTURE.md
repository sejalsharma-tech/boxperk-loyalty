# System Architecture — Khulja Reward (boxperk-loyalty)

## 1. Three-Tier Design
- Presentation Layer (frontend/): React 19 + TypeScript + Vite SPA styled with Tailwind CSS, Axios JWT interceptor (src/api/client.ts), html5-qrcode scanner, qrcode.react sticker generator, and Web Audio synthesizer (src/utils/sound.ts).
- Application Layer (backend/): FastAPI REST API split into auth.py, customer.py, and owner.py routers with JWT RBAC (CUSTOMER vs. OWNER) and sliding-window rate limiting.
- Persistence Layer (MySQL 8.0): Relational schema managed via SQLAlchemy ORM.

## 2. Database Tables
- users: id, full_name, email (unique), password_hash (bcrypt), role, points_balance, created_at
- product_batches: id, batch_code (unique), product_name, sku, points_value, quantity, status (ACTIVE | VOID), created_at
- serial_codes: id, batch_id (FK), code_hash (SHA-256 unique), code_hint, is_redeemed, redeemed_by_user_id (FK), redeemed_at
- rewards: id, title, description, points_cost, stock_quantity, is_active, created_at
- redemptions: id, user_id (FK), reward_id (FK), points_spent, status (PENDING | FULFILLED | REJECTED), created_at
- audit_logs: id, user_id (FK), action, details, ip_address, created_at

## 3. Anti-Fraud & Concurrency Controls
- Row-level locking (with_for_update()) on serial_codes prevents double-redemption race conditions.
- Sliding-window rate limiting blocks brute-force guessing (CLAIM_RATE_LIMITED).
- OwnerDashboard polls /api/owner/customers and /api/owner/audit-logs every 6 seconds when Live Radar is active.
