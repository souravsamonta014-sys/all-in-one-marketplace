# ALL IN ONE — Multi-vendor E-commerce Starter

A free-to-develop starter marketplace built with React + Vite, Express, SQLite and JWT.

## Included
- Customer storefront with category search and product cards
- Customer registration/login
- Seller registration, seller dashboard, product creation
- Admin dashboard, product approval/rejection, seller directory and order status management
- Cart and checkout with Cash on Delivery
- Razorpay order/payment verification scaffold (requires Razorpay keys; transaction fees may apply)
- SQLite database created automatically

## Requirements
- Node.js 20+ (LTS recommended)
- npm

## Run locally
Open two terminals.

### 1) Backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
Backend: http://localhost:5000

### 2) Frontend
```bash
cd client
npm install
npm run dev
```
Frontend: http://localhost:5173

## First admin account
Register normally from the website using the email you want to use as the owner account. Stop the backend, then promote that account to admin directly in SQLite:
```sql
UPDATE users SET role = 'admin' WHERE email = 'YOUR_EMAIL';
```
You can open the database with DB Browser for SQLite. The database file is created at `server/data/marketplace.db`.

After running the SQL update, restart the backend and sign out/sign in on the website so the new admin role is loaded. The **Admin** button will appear in the top navigation. Only accounts whose database role is `admin` can open admin APIs.

## Razorpay online payments
1. Create a Razorpay account and obtain test API Key ID and Key Secret.
2. Put them in `server/.env` as `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
3. Add your public key ID to `client/.env` as `VITE_RAZORPAY_KEY_ID`.
4. For production, configure webhooks, HTTPS, shipping, tax invoices, refund handling and full payment reconciliation.
If keys are not configured, COD remains available and the online option displays a setup message.

## Important before launch
This is a development starter, not a production-ready marketplace. Before accepting real payments or public sellers, add email/phone verification, password reset, rate limiting, image storage/CDN, seller KYC, moderation workflows, shipping integration, GST/tax compliance, privacy/terms/returns policies, backups, monitoring and security review. Never expose the Razorpay secret or JWT secret in frontend code.
