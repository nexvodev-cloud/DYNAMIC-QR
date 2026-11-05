# NEXVO Dynamic QR SaaS — runnable MVP

A MERN starter with registration/login, dynamic QR creation, destination editing,
redirects, scan counts, and a dashboard.

## Requirements
- Node.js 20+
- MongoDB running locally, or a MongoDB Atlas connection string

## Run locally
1. Extract this ZIP.
2. Open a terminal in the extracted `nexvo-dynamic-qr` folder.
3. Install root helper and app dependencies:
   ```bash
   npm install
   npm run install:all
   ```
4. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` and a long random `JWT_SECRET`.
5. Start MongoDB, then run:
   ```bash
   npm run dev
   ```
6. Open http://localhost:5173 and register an account.

Backend: http://localhost:5000

## MVP functionality
- User registration and login
- JWT authentication
- Create URL, Google Review, WhatsApp, and general redirect QR records
- Edit destination while keeping the same QR URL
- Enable/disable QR
- Download QR as PNG from dashboard
- Public redirect endpoint: `/q/:qrId`
- Basic scan count and scan-event records

## Before public production launch
This is a runnable MVP, not a fully audited commercial SaaS. Before taking real customers:
- Deploy behind HTTPS and set exact frontend CORS origin.
- Use a strong secret, managed MongoDB backups, monitoring and error alerting.
- Add email verification, password reset, refresh-token rotation, MFA and account recovery.
- Add billing only after verifying Razorpay webhook signatures and subscription state server-side.
- Add URL allow-listing / abuse review, bot filtering, retention policy and privacy notice.
- Add rate limits to auth and QR creation, pagination, export controls, and automated tests.
- Configure a persistent public API domain. QR codes encode `VITE_PUBLIC_BASE_URL` (default local API).
- Do not use localhost QR links for printed/public QR codes.

## Environment
See `backend/.env.example` and `frontend/.env.example`.
"# DYNAMIC-QR" 
