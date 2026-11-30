# System Architecture — Khulja Reward (`boxperk-loyalty`)

## 1. High-Level Architecture
Khulja Reward follows a decoupled three-tier client-server architecture:
- **Presentation Layer (`frontend/`):** Single-Page Application built with React, TypeScript, Vite, and Tailwind CSS. Communicates with the backend via a centralized Axios client (`src/api/client.ts`) that attaches JWT Bearer tokens automatically.
- **Application & Security Layer (`backend/`):** FastAPI REST API organized into modular domain routers (`auth`, `customer`, `owner`), enforcing Role-Based Access Control (`CUSTOMER` vs. `OWNER`), sliding-window rate limiting on claim attempts, and transactional database locks (`with_for_update()`).
- **Persistence Layer (MySQL 8.0):** Normalized relational schema managed via SQLAlchemy ORM.

## 2. Database Schema Overview
- **`users`:** Stores `id`, `full_name`, `email` (unique indexed), `password_hash` (bcrypt), `role` (`CUSTOMER` | `OWNER`), `points_balance`, and `created_at`.
- **`product_batches`:** Tracks manufacturing runs (`batch_code`, `product_name`, `sku`, `points_value`, `quantity`, `status`: `ACTIVE` | `VOID`).
- **`serial_codes`:** Stores individual bottle codes linked to `batch_id`, hashed via SHA-256 (`code_hash`), with `code_hint`, `is_redeemed`, `redeemed_by_user_id`, and `redeemed_at`.
- **`rewards`:** Stores catalog items (`title`, `description`, `points_cost`, `stock_quantity`, `is_active`).
- **`redemptions`:** Tracks customer reward claims (`user_id`, `reward_id`, `points_spent`, `status`: `PENDING` | `FULFILLED` | `REJECTED`, `created_at`).
- **`audit_logs`:** Immutable security ledger storing `user_id`, `action`, `details` (including customer email and serial hint), `ip_address`, and `created_at`.

## 3. Anti-Fraud & Concurrency Controls
- **Row-Level Locking:** Serial verification acquires a database row lock on `serial_codes` before validating and crediting points, eliminating race conditions from simultaneous scans.
- **Brute-Force Rate Limiting:** Per-user sliding window limits repeated invalid code guesses (`CLAIM_RATE_LIMITED`) and logs the attempt with exact email and timestamp to the Factory Security Feed.
