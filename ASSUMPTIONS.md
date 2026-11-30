# Project Assumptions — Khulja Reward (boxperk-loyalty)

This file explains all the business rules, security protections, and extra enhancements built into Khulja Reward in simple, everyday words.

1. One Bottle Box = One Secret Code (Single-Use Protection)
- Every sealed bottle box leaves the factory with one unique 12-character code (for example, KLJ9-8842-BOTL) printed inside the top lid.
- Once a customer scans or enters that code, it is locked forever so nobody else can reuse or share it.

2. Serial Codes Are Never Saved in Plain Text
- Actual 12-character codes are never stored directly in the MySQL database.
- Each code is converted into a one-way SHA-256 digital fingerprint (code_hash) before saving, keeping only the last 4 characters (code_hint) so customers can identify their bottle in their history.

3. Indian Rupees (₹ INR) & Point Value
- All prices, reward budgets, and gift vouchers use Indian Rupees (₹ INR).
- 1 Loyalty Point equals ₹2.00 in reward value (for example, 250 points = ₹500 voucher value).

4. Customer Membership Tiers (Silver, Gold & Platinum VIP)
- Silver Member (0 to 999 points): Starting tier with instant ₹ voucher access and authenticity verification.
- Gold Member (1,000 to 2,499 points): Unlocks free courier shipping on all bottle rewards.
- Platinum VIP (2,500+ points): Highest tier with VIP priority dispatch and early access to limited-edition bottles.

5. Reward Claims & Automatic Point Refunds
- Redeeming a bottle or voucher deducts points immediately so the same points cannot be spent twice.
- Orders start as Preparing (PENDING) in the Factory Operations Console.
- If Factory Staff approve an order, it becomes Approved (FULFILLED) and issues a copyable voucher code (KLJ-0001).
- If Factory Staff decline an order (REJECTED), 100% of the spent points are automatically refunded to the customer's wallet.

6. Separate Roles (Customers vs. Factory Staff)
- Customers can register freely on the landing page, scan bottle boxes, download certificates, and redeem rewards.
- Factory Staff (OWNER) accounts cannot be created from the public sign-up form—only authorized staff (operations@boxperk.in) can print QR sticker batches, cancel batches, or approve orders.

7. Anti-Fraud Protection & Live Radar Monitoring
- Guessing Protection (Rate Limiting): Repeated invalid code guesses are blocked automatically and logged as a fraud alert.
- Login & Fraud Tracking: Every customer login and every duplicate, invalid, or cancelled code scan records the customer's email address, exact timestamp, and client IP address.
- Live Radar (6-Second Auto-Refresh): On the Factory Operations Console, Live Radar: ON refreshes scan counts, customer logins, pending orders, and fraud alerts every 6 seconds without needing a manual page refresh.

8. Built-In Web Audio Verification Chimes
- The app synthesizes clean sound effects directly in the browser without external MP3 files:
  - Ascending Success Chime: Plays when a genuine bottle is verified, a bonus perk is spun, a reward is claimed, a QR batch is minted, or an order is approved.
  - Low Alert Double-Pulse: Plays when a duplicate/invalid code is blocked or an order is declined.
  - Mute / Unmute Toggle: Users and staff can mute or unmute sounds anytime via the speaker icon in the top bar.

9. Digital Bottle Authenticity Certificates & Eco-Impact Counter
- Authenticity & Care Certificate: Every registered bottle box gets a printable Certificate of Bottle Authenticity tailored to its material (Ayurveda copper care, 304 stainless steel thermal care, or borosilicate glass care).
- Eco-Impact Counter: Each verified reusable bottle is counted as preventing 156 single-use plastic water bottles per year on the customer's Khulja Pass card.

10. Interactive Landing Unbox Preview, Bonus Spin & Factory Presets
- Landing Unbox Preview & Legal Modals: Visitors can preview an inner-lid seal scan on the login page and read the Program Terms and Privacy Policy modals.
- Unboxing Bonus Spin & 3D Bottle Cards: Verified buyers unlock a celebratory spin on the Khulja Golden Seal, and bottle reward cards tilt smoothly in 3D perspective on hover.
- Factory Quick-Fill Presets & CSV Exports: Factory staff can auto-fill popular bottle SKUs in one click, preview total ₹ batch liability, and export QR sticker sheets, customer points statements, and security audit logs to CSV.
