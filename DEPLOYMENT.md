# BloomIQ Global — Hostinger Production Deployment Guide

This guide covers deploying **BloomIQ Global** on **Hostinger Node.js Web App** hosting with **Hostinger MySQL / MariaDB**.

---

## 1. Architecture Overview

- **Runtime:** Node.js `22.x` (supported `>=20.0.0 <25.0.0`)
- **Frontend:** React + Vite production bundle built into `frontend/dist/`
- **Backend:** Express.js ES module server (`backend/src/server.js`)
  - Serves all REST APIs under `/api/v1/*`
  - Serves `/sitemap.xml` and `/robots.txt`
  - Serves `frontend/dist/` static assets and SPA fallback in `production`
  - Ensures unmatched `/api/*` routes always return JSON `404` (never `index.html`)
- **Database:** Hostinger MySQL / MariaDB via `mysql2/promise`

---

## 2. Hostinger MySQL / MariaDB Setup

1. In **hPanel -> Databases -> Management**, create a new MySQL database and user.
2. Record:
   - `DB_NAME`, `DB_USER`, `DB_PASSWORD`
   - `DB_HOST`: Use `127.0.0.1` for local Hostinger application connections (or set `DATABASE_URL`).
   - `DB_PORT`: `3306`
3. Enable **Automated Daily Backups** in hPanel for the database.

---

## 3. Git Repository Preparation & Hostinger Git Deployment

1. Verify `.gitignore` excludes `.env`, `node_modules/`, `frontend/dist/`, and `backend/uploads/`.
2. Never commit `.env` files, API secrets, or credentials to Git.
3. Push your clean repository to GitHub (private repository recommended).
4. In **hPanel -> Websites -> Node.js Web App**:
   - Connect your GitHub repository and branch (e.g., `main`).
   - Select **Node.js 22.x**.
   - **Build Command:**
     ```bash
     npm install && npm install --prefix frontend && npm install --prefix backend --omit=dev && npm run build
     ```
   - **Start Command:**
     ```bash
     npm start
     ```
     *(Runs `node backend/src/server.js`)*

---

## 4. Production Environment Variables

Configure these in **hPanel -> Node.js Environment Variables** (never in Git):

```env
NODE_ENV=production
PORT=5000
CLIENT_URL=https://yourdomain.com,https://www.yourdomain.com
SERVE_CLIENT_DIST=true
LOG_LEVEL=info

# Database (use either DATABASE_URL or manual 127.0.0.1 credentials)
DATABASE_URL=mysql://DB_USER:DB_PASSWORD@127.0.0.1:3306/DB_NAME
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=your_db_name
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_CONNECTION_LIMIT=10

# Authentication (generate a 32+ char random secret)
JWT_SECRET=replace-with-cryptographically-random-secret
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12

# Razorpay (test in Sandbox first before switching to Live keys)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
TAX_RATE_PERCENT=18

# Cloudinary (private document storage)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Nodemailer SMTP
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM=no-reply@yourdomain.com

# WhatsApp Business Cloud API
WHATSAPP_API_URL=https://graph.facebook.com/v21.0
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_BUSINESS_NUMBER=
```

---

## 5. Database Migrations, Seeding & First Super Admin

Run these commands once via Hostinger SSH / Terminal after setting environment variables:

```bash
# 1. Run all 15 MySQL migrations (58 tables)
npm run migrate

# 2. Check migration status
npm run migrate:status

# 3. Seed RBAC roles, permissions, 20 workflow stages, 12 service categories, and default settings
npm run seed

# 4. Create the first SUPER_ADMIN securely
npm run create-super-admin --prefix backend
```

---

## 6. Domain, HTTPS, Webhooks & Monitoring

1. **HTTPS & Domain:** Force HTTPS in hPanel SSL settings. Because `NODE_ENV=production` and `app.set('trust proxy', 1)` are configured, `bloomiq_token` and `bloomiq_csrf` cookies automatically use `Secure` and `SameSite=Strict`.
2. **Razorpay Webhook:**
   - In Razorpay Dashboard -> Webhooks, add:
     `https://yourdomain.com/api/v1/payments/webhook`
   - Select events: `payment.captured`, `payment.failed`.
   - Copy the Webhook Secret into `RAZORPAY_WEBHOOK_SECRET`.
3. **Health Monitoring:** Point UptimeRobot / Hostinger monitor to:
   `https://yourdomain.com/api/v1/health`
   Expect HTTP `200` with `"database": { "connected": true }`.
4. **Application Logging:** In `NODE_ENV=production`, `logger.js` outputs structured JSON logs and `morgan('combined')` logs HTTP access.

---

## 7. Post-Deployment Verification Checklist

1. **Health Check:** Visit `https://yourdomain.com/api/v1/health` -> verify `success: true` and `database.connected: true`.
2. **SPA & API 404 Guard:** Visit `https://yourdomain.com/countries` (renders React SPA) and `https://yourdomain.com/api/v1/nonexistent` (returns JSON `404`).
3. **Student Registration & DB Persistence:** Register a test student at `/register`, verify `users` and `student_profiles` rows persist in Hostinger MySQL.
4. **Admin Authentication:** Sign in at `/admin/login` with your `SUPER_ADMIN` credentials and verify `/admin` analytics load from MySQL.
5. **Payment Sandbox Test:** Test booking + Razorpay Checkout using **Razorpay Sandbox (`rzp_test_...`)** keys and verify signature + webhook capture + invoice generation before switching to live Razorpay keys.
