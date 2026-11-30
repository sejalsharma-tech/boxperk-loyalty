# Khulja Reward (boxperk-loyalty) — Bottle Authenticity & Customer Loyalty Platform

Khulja Reward is a full-stack anti-counterfeit packaging verification and customer loyalty platform built for Indian drinkware brands (hammered copper bottles, double-walled insulated vacuum flasks, borosilicate glass detox sippers, and smart LED steel bottles).

## Tech Stack
- Frontend: React 19, TypeScript, Vite, Tailwind CSS (#4A154B Aubergine, #FFFFFF White, #ECB22E Yellow), Lucide Icons, qrcode.react, html5-qrcode, Web Audio API
- Backend: Python 3.14, FastAPI, SQLAlchemy ORM, Alembic, Pydantic v2, JWT (python-jose), Bcrypt
- Database: MySQL 8.0 (boxperk_loyalty)

## Key Features
1. Customer Portal: Live webcam QR scanner and 12-character serial verification, Khulja Pass wallet with Silver/Gold/Platinum VIP tiers, 156 bottles/year eco-impact counter, printable Digital Bottle Authenticity & Care Certificates, Unboxing Bonus Spin wheel, 3D tilt bottle cards (₹ INR), voucher wallet, and CSV statement export.
2. Factory Operations Console: One-click bottle batch presets, production line tags, live batch ₹ liability calculator, printable QR sticker sheets with CSV export, order dispatch approval/rejection with automatic point refunds, and a 6-second Live Radar tracking customer logins and blocked fraud alerts.

## Local Setup & Run Instructions
1. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`.
2. Create MySQL database: `CREATE DATABASE IF NOT EXISTS boxperk_loyalty CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
3. Start Backend: `cd backend && source venv/bin/activate && pip install -r requirements.txt && uvicorn app.main:app --reload --port 8000`
4. Start Frontend: `cd frontend && npm install && npm run dev` (open `http://localhost:5173`)

## Demo Login Credentials
- Factory Operations Staff: `operations@boxperk.in` / `PlantOps@2026`
- Customer Portal: Register any free customer account on the landing screen.
