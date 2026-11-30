# Khulja Reward (`boxperk-loyalty`) — Bottle Authenticity & Customer Loyalty Platform

Khulja Reward is a full-stack anti-counterfeit packaging verification and customer loyalty web application built for Indian drinkware brands (copper bottles, double-walled vacuum flasks, borosilicate glass sippers, and smart LED steel bottles).

## Tech Stack
- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS (Aubergine `#4A154B`, White `#FFFFFF`, Yellow `#ECB22E`), Lucide Icons, `qrcode.react`, `html5-qrcode`
- **Backend:** Python 3.14, FastAPI, SQLAlchemy ORM, Pydantic v2, JWT (`python-jose`), Bcrypt
- **Database:** MySQL 8.0 (`boxperk_loyalty`)

## Key Features
1. **Customer Portal (`CustomerDashboard`):**
   - Scan live QR codes via webcam/phone camera or enter 12-character inside-lid serial codes (`XXXX-XXXX-XXXX`).
   - Instant points wallet credit (`1 pt = ₹2.00` value) with Silver, Gold, and Platinum VIP tier progression.
   - Bottle & Flask Rewards Storefront (`₹ INR`) featuring 3D interactive product cards (*Pure Hammered Copper Water Bottle*, *Matte Aubergine Insulated Vacuum Flask*, *Borosilicate Glass Detox Sipper*, *Smart LED Steel Sports Bottle*, and *₹500 Bottle E-Vouchers*).
   - Live voucher wallet (`My Vouchers & Gift Orders`) with copyable codes (`KLJ-0001`), digital pass modals, and downloadable CSV points statements.
2. **Factory Operations Console (`OwnerDashboard`):**
   - Mint single-use cryptographic bottle packaging batches (`1-500` boxes per batch) with printable QR sticker sheets and CSV label export.
   - Manage live bottle catalog inventory, approve/decline reward dispatches (with automatic point refunds on rejection), and void compromised batches.
   - Real-time security telemetry: **Registered Customers & Last Login Activity** table and **Live Scan & Fraud Security Feed** logging exact customer email addresses, timestamps, and client IPs for every login and blocked fraud attempt (`CLAIM_DUPLICATE`, `CLAIM_INVALID`, `CLAIM_VOID_ATTEMPT`, `CLAIM_RATE_LIMITED`).

## Local Setup & Run Instructions

### 1. Database (MySQL 8.0)
Ensure MySQL is running (`brew services start mysql`) and create the database:
```sql
CREATE DATABASE IF NOT EXISTS boxperk_loyalty CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend (FastAPI)
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Demo Credentials
- **Factory Operations Staff:** `operations@boxperk.in` / `PlantOps@2026`
- **Customer Account:** Register any free customer account on the landing screen or sign in with an existing customer email.
