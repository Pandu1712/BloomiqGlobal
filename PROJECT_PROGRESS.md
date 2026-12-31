# BloomIQ Global — Project Progress

## Phased Implementation Roadmap

- **Phase 1: Architecture, Scaffolding, Design System & Health Baseline** — *Completed*
  - Separate `client/` (React + Vite + Tailwind CSS + React Router + Axios + Zustand + TanStack Query + Lucide React + Framer Motion) and `server/` (Node.js + Express ESM MVC + Nodemon)
  - Root `package.json` with `concurrently` (`npm run dev`), Prettier formatting (`.prettierrc`), `.gitignore`, `README.md`
  - Environment templates (`client/.env.example`, `server/.env.example`), centralized error handling, MySQL pool setup, `/api/v1/health`, Vite `/api` proxy
  - Automated baseline tests (Vitest + Supertest) and production build verification
- **Phase 2: Database Architecture, Migrations & Seed Structure** — *Completed*
  - 9 modular MySQL/MariaDB migration files covering all 52 normalized tables (`001_auth_tables.js` through `009_system_tables.js`)
  - Migration runner (`runMigrations.js` with `up`, `down`, `status`, and `schema_migrations` tracking)
  - Reference seed script (`seed.js` for roles, permissions, role_permissions, lead_sources, service_categories, and default admin_settings — zero invented catalogue data)
  - Transaction helper `withTransaction()` in `server/src/config/db.js`
  - Complete schema documentation in `DATABASE_SCHEMA.md` and automated schema/transaction tests
- **Phase 3: Express Backend Foundation** — *Completed*
  - Enhanced `app.js` & `server.js` with `helmet`, `cors`, `cookie-parser`, `compression`, `morgan`, `express-rate-limit`, and graceful shutdown
  - `db.js` supports both `DATABASE_URL` and manual Hostinger MySQL (`127.0.0.1`) with connection pooling and `closeDatabasePool()`
  - Reusable `apiResponse.js`, `asyncHandler.js`, `logger.js`, `validateRequest.js`, and MVC `health` layers (`model`, `service`, `validator`, `controller`, `routes`)
  - Automated foundation tests (`tests/foundation.test.js`) and MySQL connectivity probe

- **Phase 4: Authentication & Authorization** — *Completed*
  - Student registration, login, logout, email verification, forgot/reset password, profile management, change password, and session management
  - Admin/staff login, protected admin routes, staff activation/deactivation, and audit logging (`audit_logs`)
  - 8 RBAC roles (`SUPER_ADMIN`, `ADMIN`, `COUNSELLOR`, `APPLICATION_MANAGER`, `DOCUMENT_VERIFIER`, `FINANCE_MANAGER`, `CONTENT_MANAGER`, `STUDENT`)
  - `bcryptjs` password hashing, JWT in `HttpOnly` + `SameSite` (+ `Secure` in prod) cookies, double-submit CSRF protection, rate limiting, and privilege escalation prevention
  - `user_sessions` migration (`010_user_sessions_table.js`) and secure CLI (`npm run create-super-admin`)
  - Automated authentication & RBAC tests (`tests/auth.test.js`)

- **Phase 5: Frontend Foundation & Design System** — *Completed*
  - Installed `react-hook-form`, `zod`, and `@hookform/resolvers` alongside React Router, Axios, Zustand, TanStack Query, Framer Motion, Lucide React, and Tailwind CSS v4
  - Axios client (`services/api.js`) with `withCredentials: true`, automatic `x-csrf-token` header injection, and `VITE_API_BASE_URL` env support
  - Zustand stores (`useAppStore` for mobile nav & toasts, `useAuthStore` for in-memory auth state)
  - Complete reusable component library: `Header`, `Navbar`, `MobileNav`, `Footer`, `HeroSection`, `CountryCard`, `UniversityCard`, `CourseCard`, `ServiceCard`, `TestimonialCard`, `FormControls`, `Button`, `Modal`, `Dropdown`, `ToastContainer`, `Skeleton`/`CardSkeleton`, `EmptyState`, `ErrorState`, `Pagination`, `Breadcrumbs`
  - 3 responsive layouts: `PublicLayout`, `StudentLayout`, `AdminLayout`
  - Automated client component tests (`tests/components.test.jsx`, `tests/App.test.jsx`) and Vite production build

- **Phase 6: Public Website Development** — *Completed*
  - Backend Public Catalogue & Lead APIs (`/api/v1/public/*`: home, countries, universities, courses, services, scholarships, testimonials, blogs, faqs, pages, contact, newsletter, free consultation booking)
  - Backend Admin CMS APIs (`/api/v1/admin/cms/*`: banners CRUD, CMS page content editor, featured entity toggles)
  - All 22 public pages implemented in `client/src/pages/public/` + `HomePage` with all 18 sections (announcement bar, navigation, hero, search, destinations, universities, courses, services, process, why BloomIQ, stories, scholarships, free CTA, Instagram, WhatsApp, newsletter, footer)
  - Zero fabricated production data: all catalogue data comes from MySQL with clean empty states when unpopulated
  - Automated server (`tests/public.test.js`) and client (`tests/App.test.jsx`) tests and Vite production build

- **Phase 7: Study Abroad Catalogue** — *Completed*
  - Migration `011_catalogue_enhancements.js` adding `flag_emoji`, `study_benefits`, `languages`, `education_system`, `admission_info`, `estimated_living_expenses`, `available_intakes`, `ranking_source`, `ranking_year`, `admission_requirements`, `tuition_summary`, `scholarship_summary`, `application_deadlines`, `information_source`, `last_verified_at`, and `student_favourites` table
  - Discovery filters (country, degree type, subject, tuition range, intake), side-by-side university comparison (`/universities/compare`), student favourites (`/api/v1/favourites`), and study enquiry submission (`/api/v1/public/enquiries`)
  - Admin catalogue management APIs (`/api/v1/admin/catalogue/*`) & UI (`AdminCataloguePage.jsx`) for countries, universities, courses, intakes, requirements, and publish/unpublish toggles
  - Automated tests (`tests/catalogue.test.js`) and Vite production build

- **Phase 8: Consultancy Services & Bookings** — *Completed*
  - Migration `012_services_and_slots.js` adding `discount_price`, `delivery_method`, `eligibility`, `required_documents`, `is_bookable` on `services` and `appointment_slots` table (`slot_id` FK on `appointments`)
  - Updated `seed.js` with 12 configurable service categories
  - Atomic `withTransaction()` booking engine (`bookings.model.js`) with `FOR UPDATE` row locking on `appointment_slots` to prevent double booking, coupon validation, and order generation
  - Admin services & slots APIs (`/api/v1/admin/services/*`) + UI (`AdminServicesPage.jsx`)
  - Enhanced `ServiceDetailPage.jsx` and `BookConsultationPage.jsx` supporting online, phone, and in-person consultations
  - Automated tests (`tests/bookings.test.js`) and Vite production build

- **Phase 9: Student Portal** — *Completed*
  - Migration `013_student_work_experience.js` (`student_work_experience` table + `preferred_courses` on `student_preferences`, 56 total tables)
  - Private document storage (`cloudinaryStorage.js` with `type: 'authenticated'` & signed URLs) and `multer` upload validation (`PDF/JPG/PNG/WEBP`, max 5 MB)
  - Strictly student-scoped `/api/v1/student/*` APIs (dashboard, profile, education, work experience, test scores, applications + status history + checklists, private documents, payments & invoices)
  - Student frontend pages (`StudentLoginPage`, `StudentRegisterPage`, `StudentDashboardPage`, `StudentProfilePage`, `StudentApplicationsPage`, `StudentDocumentsPage`, `StudentPaymentsPage`)
  - Automated security & upload tests (`tests/studentPortal.test.js`) and Vite production build

- **Phase 10: Complete Admin Dashboard & CRM** — *Completed*
  - Backend Admin CRM, Analytics & Operations APIs (`/api/v1/admin/crm/*`) strictly protected by `authenticate`, `requireRoles`, and `requirePermissions`
  - Live MySQL analytics (16 KPIs, monthly enquiry trends, application conversion rate, counsellor performance)
  - Lead CRM (capture, assign counsellor, status, follow-ups, activity history, WhatsApp/email links, convert to student)
  - Application & Document Verification workflows (assign manager, status history, approve/reject/request corrections with `document_reviews`)
  - Responsive `AdminLayout` with all 23 sidebar modules, `AdminOverviewPage`, `AdminLeadsPage`, `AdminApplicationsPage`, `AdminDocumentsPage`, `AdminStaffPage`, `AdminResourcePage`, and `AdminLoginPage`
  - Automated RBAC & CRM tests (`tests/adminCrm.test.js`) and Vite production build

- **Phase 11: Application Process Management** — *Completed*
  - Migration `014_application_workflow.js` (`application_workflow_stages` table, staff submission confirmation columns on `student_applications`, `expiry_date` + `parent_document_id` on `application_documents`, `assigned_staff_id` + `last_reminded_at` on `application_checklists`, 57 total tables)
  - Seeded all 20 workflow stages (`ENQUIRY_RECEIVED` through `COMPLETED`, `ON_HOLD`, `REJECTED`, `CANCELLED`), admin-configurable via `/api/v1/admin/crm/workflow-stages`
  - Enforces explicit authorized staff confirmation (`confirm_university_submission: true`) before transitioning to `APPLICATION_SUBMITTED`
  - `NotificationService` for status changes (to student), document uploads (to assigned counsellor), task reminders, and overdue task alerts (to admins)
  - Document preview (signed URLs), version history, expiry tracking, rejection reasons, and correction requests
  - Automated workflow & notification tests (`tests/workflow.test.js`) and Vite production build

- **Phase 12: Razorpay Payment Integration** — *Completed*
  - Installed `razorpay` SDK and added `015_razorpay_webhooks.js` (`payment_webhook_events` table for idempotent webhook processing, 58 total tables)
  - Server-side order & GST tax calculation (`PaymentsModel`), HMAC-SHA256 payment signature & raw-body webhook verification (`RazorpayService`), failure recording, payment retry, and automatic invoice generation
  - Admin/Finance Manager reconciliation reports and eligible refund processing (`/api/v1/admin/payments/*`)
  - Frontend Razorpay Checkout integration (`paymentsApi.js`, `StudentPaymentsPage.jsx`, `AdminPaymentsPage.jsx`)
  - Automated payment, webhook idempotency, and refund tests (`tests/payments.test.js`) and Vite production build

- **Phase 13: Communication Integrations** — *Completed*
  - 10 Nodemailer email templates (`emailTemplates.js`)
  - Official WhatsApp Business Cloud API integration (`whatsapp.service.js`) with approved templates & click-to-chat URLs
  - In-App Notifications API (`/api/v1/notifications/*`) + `NotificationCenter.jsx` in Student & Admin layouts
  - Editable Instagram & WhatsApp social settings (`seed.js` + `HomePage.jsx`)
  - Automated communication tests (`tests/communications.test.js`) and Vite production build
- **Phase 4: Public Discovery & CMS-Editable Catalog** — *Pending*
  - Country, university, and course discovery pages + search/filters backed by MySQL
- **Phase 5: Enquiries, Consultations & Razorpay Payments** — *Pending*
  - Student enquiries, free & paid consultation bookings, consultancy service purchases, Razorpay order/verification, Nodemailer notifications
- **Phase 6: Student Portal, Applications & Cloudinary Uploads** — *Pending*
  - Application management, status tracking, document uploads via Cloudinary, payment history
- **Phase 7: Admin CRM, Staff Management & Analytics** — *Pending*
  - Admin/staff CRM dashboard, full CRUD for countries/universities/courses/services, staff permissions, analytics & reporting

---

## Phase 1 Log
- Created `.gitignore`, `README.md`, `PROJECT_PROGRESS.md`, `.prettierrc`, `.prettierignore`, and root `package.json` (`concurrently` + `prettier`).
- Scaffolded `server/` (`src/config`, `src/controllers`, `src/middlewares`, `src/migrations`, `src/models`, `src/routes`, `src/services`, `src/utils`, `src/validators`, `tests/`) with ES modules, Express 4, Helmet, CORS, Cookie Parser, Zod env validation, `mysql2/promise` pool, Nodemon, centralized error handling, and `/api/v1/health`.
- Scaffolded `client/` (`src/assets`, `src/components/{common,layout,ui}`, `src/features`, `src/hooks`, `src/layouts`, `src/pages`, `src/routes`, `src/services`, `src/store`, `src/styles`, `src/utils`, `tests/`) with React 19, Vite (port `5173` + `/api` proxy to `5000`), Tailwind CSS v4 pastel design tokens, React Router, Axios, Zustand, TanStack Query, Lucide React, Framer Motion, and `HomePage` wired to `/api/v1/health`.
- Ran `npm run format` (Prettier), `npm test` (Server: 3/3 passed; Client: 1/1 passed), and `npm run build` (Vite production build succeeded).

## Phase 2 Log
- Added `withTransaction()` to `server/src/config/db.js`.
- Created 9 migration modules (`001_auth_tables.js` .. `009_system_tables.js`) defining 52 InnoDB `utf8mb4` tables with foreign keys, indexes, `DECIMAL(12,2)` financial columns, unique constraints, and soft deletes.
- Created `server/src/migrations/index.js`, `server/src/migrations/runMigrations.js`, and `server/src/migrations/seed.js`.
- Created `DATABASE_SCHEMA.md` and added `migrate`, `migrate:down`, `migrate:status`, and `seed` npm scripts.
- Added `server/tests/migrations.test.js` verifying all 52 tables, dependency order, financial precision, unique constraints, and transaction commit/rollback.

## Phase 3 Log
- Installed `compression`, `morgan`, and `express-rate-limit` in `server/`.
- Updated `server/src/config/env.js` and `server/src/config/db.js` to support `DATABASE_URL` and manual Hostinger `127.0.0.1` MySQL pooling + `closeDatabasePool()`.
- Added `logger.js`, `apiResponse.js`, `asyncHandler.js`, `validateRequest.js`, `rateLimiter.js`, and MVC health layers (`health.model.js`, `health.service.js`, `health.validator.js`, `routes/index.js`).
- Added graceful shutdown (`SIGINT`, `SIGTERM`, `uncaughtException`, `unhandledRejection`) in `server/src/server.js`.
- Added `server/tests/foundation.test.js` and verified all tests pass.

## Phase 4 Log
- Installed `bcryptjs`, `jsonwebtoken`, and `nodemailer` in `server/`.
- Added `010_user_sessions_table.js` for persistent JWT session management and updated `seed.js` with the 8 RBAC roles.
- Created `authTokens.js`, `mailer.js`, `authMiddleware.js` (`authenticate`, `requireRoles`, `requirePermissions`), `csrfProtection.js`, `auth.model.js`, `auth.validator.js`, `auth.service.js`, `auth.controller.js`, `adminStaff.controller.js`, `auth.routes.js`, and `adminStaff.routes.js`.
- Created `server/src/cli/createSuperAdmin.js` (`npm run create-super-admin`) and `server/tests/auth.test.js`.

## Phase 5 Log
- Installed `react-hook-form`, `zod`, and `@hookform/resolvers` in `client/`.
- Enhanced `client/src/services/api.js` (Axios + CSRF cookie-to-header interceptor) and added `useAuthStore.js` + toast state in `useAppStore.js`.
- Built all Phase 05 reusable components (`Header`, `Navbar`, `MobileNav`, `Footer`, `HeroSection`, `CountryCard`, `UniversityCard`, `CourseCard`, `ServiceCard`, `TestimonialCard`, `FormControls`, `Button`, `Modal`, `Dropdown`, `ToastContainer`, `Skeleton`, `EmptyState`, `ErrorState`, `Pagination`, `Breadcrumbs`).
- Built `PublicLayout`, `StudentLayout`, and `AdminLayout`, wired routes in `AppRoutes.jsx`, added `tests/components.test.jsx`, and verified `npm test` + `npm run build`.

## Phase 6 Log
- Created `server/src/models/public.model.js`, `adminCms.model.js`, `public.validator.js`, `public.controller.js`, `adminCms.controller.js`, `public.routes.js`, and `adminCms.routes.js`.
- Built `client/src/services/publicApi.js`, `AnnouncementBar.jsx`, updated `Header.jsx`, `Navbar.jsx`, `Footer.jsx`, `PublicLayout.jsx`, and `HomePage.jsx` with all 18 sections.
- Created all 22 public pages (`CmsContentPage`, `CountriesPage`, `CountryDetailPage`, `UniversitiesPage`, `UniversityDetailPage`, `CoursesPage`, `CourseDetailPage`, `ServicesPage`, `ServiceDetailPage`, `PricingPage`, `BookConsultationPage`, `SuccessStoriesPage`, `BlogListPage`, `BlogDetailPage`, `FaqsPage`, `ContactPage`) and wired them in `AppRoutes.jsx`.
- Added `server/tests/public.test.js` and updated `client/tests/App.test.jsx`.

## Phase 7 Log
- Added `011_catalogue_enhancements.js` and `student_favourites` table (54 total tables).
- Created `favourites.model.js`, `favourites.controller.js`, `favourites.routes.js`, `adminCatalogue.model.js`, `adminCatalogue.validator.js`, `adminCatalogue.controller.js`, and `adminCatalogue.routes.js`.
- Enhanced `PublicModel`, `PublicController`, and `public.routes.js` with university compare, extended course filters, and study enquiries.
- Built `CompareUniversitiesPage.jsx`, `SourceVerificationBadge.jsx`, `FavouriteButton.jsx`, `StudyEnquiryModal.jsx`, `AdminCataloguePage.jsx`, and updated Country/University/Course discovery & detail pages.
- Added `server/tests/catalogue.test.js`.

## Phase 8 Log
- Added `012_services_and_slots.js` (55 total tables) and updated `seed.js` with 12 configurable service categories.
- Created `bookings.model.js`, `bookings.validator.js`, `bookings.controller.js`, `bookings.routes.js`, `adminServices.model.js`, `adminServices.validator.js`, `adminServices.controller.js`, and `adminServices.routes.js`.
- Built `bookingsApi.js`, `adminServicesApi.js`, `AdminServicesPage.jsx`, and updated `ServiceDetailPage.jsx` and `BookConsultationPage.jsx`.
- Added `server/tests/bookings.test.js` verifying slot availability, coupon validation, double-booking prevention, and admin service/slot creation.

## Phase 9 Log
- Added `013_student_work_experience.js` (56 total tables) and installed `multer` + `cloudinary` in `server/`.
- Built `cloudinaryStorage.js`, `uploadMiddleware.js`, `studentPortal.model.js`, `studentPortal.validator.js`, `studentPortal.controller.js`, and `studentPortal.routes.js`.
- Built `studentApi.js` and student frontend pages (`StudentLoginPage`, `StudentRegisterPage`, `StudentDashboardPage`, `StudentProfilePage`, `StudentApplicationsPage`, `StudentDocumentsPage`, `StudentPaymentsPage`).
- Added `server/tests/studentPortal.test.js` verifying student-only RBAC, document ownership, and MIME validation.

## Phase 10 Log
- Built `adminCrm.model.js`, `adminCrm.validator.js`, `adminCrm.controller.js`, and `adminCrm.routes.js` covering analytics, leads CRM, applications, document reviews, students, appointments, payments, refunds, coupons, permissions, settings, and audit logs.
- Updated `AdminLayout.jsx` with all 23 sidebar navigation items and built `adminCrmApi.js`, `AdminLoginPage`, `AdminOverviewPage`, `AdminLeadsPage`, `AdminApplicationsPage`, `AdminDocumentsPage`, `AdminStaffPage`, and `AdminResourcePage`.
- Added `server/tests/adminCrm.test.js` verifying RBAC restrictions, lead conversion, application status updates, and document reviews.

## Phase 11 Log
- Added `014_application_workflow.js` (57 total tables) and seeded all 20 workflow stages in `seed.js`.
- Created `notification.service.js` and `adminWorkflow.model.js`; enhanced `StudentPortalModel`, `StudentPortalController`, `AdminCrmController`, and `adminCrm.routes.js`.
- Updated `AdminApplicationsPage.jsx`, `AdminDocumentsPage.jsx`, `StudentDocumentsPage.jsx`, and `adminCrmApi.js`.
- Added `server/tests/workflow.test.js`.

## Phase 12 Log
- Installed `razorpay` in `server/` and added `015_razorpay_webhooks.js` (58 total tables) + `tax.gst_percent` in `seed.js`.
- Built `razorpay.service.js`, `payments.model.js`, `payments.validator.js`, `payments.controller.js`, `payments.routes.js`, and `adminPayments.routes.js`; wired raw-body `/api/v1/payments/webhook` in `app.js`.
- Built `paymentsApi.js`, updated `StudentPaymentsPage.jsx` with Razorpay Checkout & retry flow, and created `AdminPaymentsPage.jsx`.
- Added `server/tests/payments.test.js` verifying order creation, HMAC signature verification, webhook idempotency, reconciliation, and refunds.

## Phase 14 Log
- Created `server/src/routes/seo.routes.js` (`/sitemap.xml` & `/robots.txt`) and `server/src/routes/compliance.routes.js` (`/api/v1/compliance/*`).
- Expanded `AdminCmsModel`, `AdminCmsController`, `public.validator.js`, and `adminCms.routes.js` with blogs, testimonials, FAQs, and 7 policy page keys.
- Created `SeoHead.jsx`, `CookieConsentBanner.jsx`, updated `Breadcrumbs.jsx` with `BreadcrumbList` JSON-LD, updated `Footer.jsx` and `AppRoutes.jsx` with all 7 policy pages, and wired `<SeoHead />` across public pages.
- Added `server/tests/seoCompliance.test.js`.

## Phase 16 Log
- Configured `server/src/app.js` and `env.js` (`SERVE_CLIENT_DIST`) to serve `client/dist/` in production with SPA fallback and an explicit `/api` 404 JSON guard.
- Added Node.js `engines` (`>=20.0.0 <25.0.0`) and root `npm start` (`node server/src/server.js`) in `package.json` and `server/package.json`.
- Created `server/tests/deployment.test.js` verifying SPA fallback and JSON API 404s.
- Created `DEPLOYMENT.md` with complete Hostinger Node.js + MySQL deployment, Git, webhook, SSL, backup, monitoring, and verification instructions.

## Phase 15 Log
- Optimized `client/src/routes/AppRoutes.jsx` with `React.lazy()` + `Suspense` and `client/vite.config.js` with `manualChunks`.
- Updated `server/src/middlewares/rateLimiter.js` to named `{ rateLimit }` import.
- Added `server/tests/securityQa.test.js` and `client/tests/qa.test.jsx`.
- Ran full monorepo format, tests (Server: 48/48, Client: 10/10), and Vite build (`9.66s`, zero chunk warnings).
- Generated `TEST_REPORT.md`.
