# AI Development & Engineering Log — Khulja Reward (`boxperk-loyalty`)

## 1. Architectural Planning & Scaffolding
- **Initial Design:** Defined the core data models (`User`, `ProductBatch`, `SerialCode`, `Reward`, `Redemption`, `AuditLog`) and established the visual design system using Aubergine (`#4A154B`), White (`#FFFFFF`), and Yellow (`#ECB22E`) with `₹ INR` localization.
- **Security Modeling:** Implemented SHA-256 hashing for serial codes, bcrypt password hashing, JWT role-based guards (`require_owner`), and row-level locking during code redemption.

## 2. Iterative Feature Refinement & Debugging
- **Live Camera QR Scanning & Printable Sheets:** Integrated `html5-qrcode` for browser camera scanning and `qrcode.react` for printable factory batch sticker sheets with CSV export.
- **Domain Pivot to Bottles & Flasks:** Standardized the entire product catalog, batch SKUs, custom vector illustrations (`IndianProductArt.tsx`), 3D perspective hover cards, and ambient background animations (`FloatingBottlesBg.tsx`) around Indian drinkware (Copper Water Bottles, Insulated Vacuum Flasks, Borosilicate Glass Sippers, and Smart LED Steel Bottles).
- **Telemetry & Debugging:**
  - Resolved a FastAPI route signature mismatch in `app/api/auth.py` where `request: Request` needed to be injected into `def login(...)` to capture client IP addresses during `USER_LOGIN` audit logging.
  - Added `/api/owner/customers` and enhanced `OwnerDashboard.tsx` with a real-time **Registered Customers & Last Login Activity** table, a **Fraud Alerts Only** filter, and one-click CSV security audit exports.
  - Fixed TypeScript strict-null checks (`l.details || ''`) and `Redemption` timestamp formatting (`created_at`) to achieve a clean production Vite build.
