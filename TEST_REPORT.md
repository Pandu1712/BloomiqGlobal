# BloomIQ Global — Phase 15 Quality Assurance & Test Report

**Run Date:** 2026-12-31
**Test Frameworks:** Vitest + Supertest (Backend), Vitest + React Testing Library + jsdom (Frontend), Vite Rollup Build

---

## 1. Automated Test Summary

### Backend (`server/` — `npm test --prefix server`)
- **Result:** **Passed** — **14 test files, 48/48 tests passed** (Duration: `17.71s`)
- **Note on Scope:** Unit and integration tests mock MySQL pool/model methods (`AuthModel`, `PublicModel`, `StudentPortalModel`, `AdminCrmModel`, `AdminWorkflowModel`, `PaymentsModel`, `NotificationsModel`) and `pool.query`/`pool.getConnection` so the full API stack (Express, Zod validation, JWT cookies, CSRF, RBAC, Multer, Razorpay HMAC, XML sitemap) runs without requiring a live MySQL instance.

| Test File | Tests | Scope Covered |
|-----------|-------|---------------|
| `tests/health.test.js` | 3 | Root `/`, `/api/v1/health`, structured 404 |
| `tests/foundation.test.js` | 5 | `DATABASE_URL` & `127.0.0.1` pooling config, Helmet headers, `apiResponse`, `validateRequest` |
| `tests/migrations.test.js` | 4 | All 58 tables, FK dependency order, `DECIMAL(12,2)` financial fields, unique constraints, `withTransaction` |
| `tests/auth.test.js` | 6 | Public admin registration blocked, bcrypt hashing, `HttpOnly` JWT + CSRF cookies, staff login, RBAC, email verify/reset |
| `tests/public.test.js` | 3 | `/api/v1/public/home`, consultation/contact/newsletter, Admin CMS RBAC |
| `tests/catalogue.test.js` | 3 | University compare, study enquiries, student favourites, `CONTENT_MANAGER` catalogue CRUD |
| `tests/bookings.test.js` | 3 | DB-backed slots, coupon validation, `FOR UPDATE` double-booking prevention, admin service/slot creation |
| `tests/studentPortal.test.js` | 3 | Student-only RBAC, document ownership enforcement, Multer MIME validation & private PDF upload |
| `tests/adminCrm.test.js` | 3 | Counsellor vs Finance RBAC, analytics, lead conversion, status update, document review |
| `tests/workflow.test.js` | 3 | Explicit staff confirmation for `APPLICATION_SUBMITTED`, checklist tasks/reminders, counsellor upload notification |
| `tests/payments.test.js` | 3 | Razorpay order & tax, HMAC-SHA256 payment & webhook verification, duplicate webhook idempotency, refunds |
| `tests/communications.test.js` | 3 | 10 Nodemailer templates, non-simulated SMTP/WhatsApp delivery checks, in-app notifications |
| `tests/seoCompliance.test.js` | 3 | `robots.txt`, dynamic `sitemap.xml`, consent recording, student data requests, CMS blog creation |
| `tests/securityQa.test.js` | 3 | Parameterized SQL injection prevention, Helmet headers/secret non-disclosure, production `Secure` + `SameSite=Strict` cookies |

### Frontend (`client/` — `npm test --prefix client`)
- **Result:** **Passed** — **3 test files, 10/10 tests passed** (Duration: `11.65s`)

| Test File | Tests | Scope Covered |
|-----------|-------|---------------|
| `tests/App.test.jsx` | 1 | HomePage brand, hero, and core sections |
| `tests/components.test.jsx` | 5 | `Modal`, `Dropdown`, `EmptyState`, `ErrorState`, `Breadcrumbs`, `Pagination`, `FormField`, all 5 domain cards, `ToastContainer` |
| `tests/qa.test.jsx` | 4 | Mobile nav accessibility (`aria-expanded`), `ContactPage` form validation (`role="alert"`), `StudentDashboardPage`, `AdminOverviewPage` |

---

## 2. Issues Found & Fixed in Phase 15
1. **Bundle Chunk Size Warning (>500 KB):** Converted secondary public, student, and admin routes to `React.lazy()` + `Suspense` in `client/src/routes/AppRoutes.jsx` and configured `manualChunks` (`react-vendor`, `query-state`, `ui-motion`) in `client/vite.config.js`. Production build now completes with **zero chunk-size warnings** (`index` main chunk: `396.27 kB`, gzip `119.60 kB`).
2. **Rate Limiter Import Deprecation:** Updated `server/src/middlewares/rateLimiter.js` to use the named `{ rateLimit }` export from `express-rate-limit`.

---

## 3. Production Build Verification (`npm run build`)
- **Result:** **Passed** (`vite build` completed in `9.66s`, `2288 modules transformed`).
- **Key Output Chunks:**
  - `dist/index.html` — `1.13 kB`
  - `dist/assets/index-*.css` — `38.39 kB` (gzip `6.80 kB`)
  - `dist/assets/react-vendor-*.js` — `51.28 kB` (gzip `18.15 kB`)
  - `dist/assets/query-state-*.js` — `101.66 kB` (gzip `34.63 kB`)
  - `dist/assets/ui-motion-*.js` — `141.44 kB` (gzip `47.11 kB`)
  - `dist/assets/index-*.js` — `396.27 kB` (gzip `119.60 kB`)
