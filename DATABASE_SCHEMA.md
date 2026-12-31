# BloomIQ Global — Database Schema (Hostinger MySQL / MariaDB)

- **Engine & Charset:** `InnoDB`, `utf8mb4`, `utf8mb4_unicode_ci`
- **Driver:** `mysql2/promise` (`server/src/config/db.js`)
- **Migration Tracking:** `schema_migrations`
- **Total Domain Tables:** 52

## Core Design Principles

1. **Normalized Relational Integrity:** Strict `PRIMARY KEY` and `FOREIGN KEY` constraints across all 9 domains.
2. **Unique Business Identifiers:**
   - `users.email`
   - `student_profiles.student_code`
   - `student_applications.application_number`
   - `service_bookings.booking_reference`
   - `orders.order_number`
   - `payments.payment_reference` & `payments.gateway_payment_id`
   - `refunds.refund_reference`
   - `invoices.invoice_number` & `invoices.order_id`
   - `coupons.code`
3. **Financial Precision:** All monetary columns (`DECIMAL(12, 2)`) paired with ISO `CHAR(3)` currency codes.
4. **Transactions:** `withTransaction()` in `server/src/config/db.js` wraps multi-step financial operations (orders, payments, refunds, invoices) and migrations.
5. **Audit & History:**
   - `application_status_history` tracks every status transition on `student_applications`.
   - `document_reviews` tracks every reviewer decision and comment on `application_documents`.
   - `audit_logs` records administrative and security-sensitive mutations.
6. **Soft Deletion:** `deleted_at TIMESTAMP NULL` on core entities (`users`, `student_profiles`, `countries`, `universities`, `courses`, `scholarships`, `services`, `service_bookings`, `leads`, `student_applications`, `application_documents`, `orders`, `blog_posts`, `testimonials`, `faqs`).
7. **JSON Usage:** Reserved strictly for flexible metadata (`metadata`, `sub_scores`, `curriculum_highlights`, `deliverables`, `amenities`, `gateway_payload`, `tags`, `old_values`, `new_values`).

---

## Domain Breakdown (52 Tables)

### 1. Authentication & RBAC (`001_auth_tables.js`)
| # | Table | Purpose |
|---|-------|---------|
| 1 | `users` | Core accounts (students, staff, admins) with unique `email` and soft delete |
| 2 | `roles` | System and custom roles (`super_admin`, `admin`, `counsellor`, `document_specialist`, `finance_manager`, `student`) |
| 3 | `permissions` | Granular module permissions (`slug`, `module`) |
| 4 | `role_permissions` | Many-to-many mapping between `roles` and `permissions` |
| 5 | `user_roles` | Many-to-many mapping between `users` and `roles` |
| 6 | `password_resets` | Hashed single-use password reset tokens with expiry |
| 7 | `email_verifications` | Hashed email verification tokens with expiry |

### 2. Student Management (`002_student_tables.js`)
| # | Table | Purpose |
|---|-------|---------|
| 8 | `student_profiles` | 1-to-1 student profile linked to `users` (`student_code`, passport mask, guardian) |
| 9 | `student_addresses` | Permanent, current, and correspondence addresses |
| 10 | `student_education` | Academic history (high school through doctorate, grades, backlogs) |
| 11 | `student_test_scores` | IELTS, TOEFL, PTE, Duolingo, GRE, GMAT, SAT, ACT scores |
| 12 | `student_preferences` | Target countries, study level, intake, and `DECIMAL(12,2)` budget range |
| 13 | `student_notes` | Counsellor/staff internal or shared notes per student |

### 3. Study Abroad Catalogue (`003_catalogue_tables.js`)
| # | Table | Purpose |
|---|-------|---------|
| 14 | `countries` | Study destinations, visa/work rights summaries, featured/active flags |
| 15 | `universities` | Universities linked to `countries`, rankings, partner status |
| 16 | `university_campuses` | Campus locations per university |
| 17 | `courses` | Programs with degree level, duration, `DECIMAL(12,2)` tuition & application fees |
| 18 | `course_requirements` | Academic, English, test, and document prerequisites |
| 19 | `intakes` | Course intake terms, deadlines, and availability status |
| 20 | `scholarships` | Country/university scholarships with `DECIMAL(12,2)` amounts |
| 21 | `accommodation_options` | Housing options with `DECIMAL(12,2)` monthly cost range |

### 4. Services & Bookings (`004_services_tables.js`)
| # | Table | Purpose |
|---|-------|---------|
| 22 | `service_categories` | Categories for consultations and packages |
| 23 | `services` | Free/paid consultations, packages, and add-ons (`DECIMAL(12,2)` price) |
| 24 | `service_bookings` | Customer/student service bookings (`booking_reference`) |
| 25 | `booking_items` | Line items per booking (`unit_price`, `line_total`) |
| 26 | `appointments` | Scheduled counsellor sessions (video/phone/in-person) |

### 5. Leads & CRM (`005_crm_tables.js`)
| # | Table | Purpose |
|---|-------|---------|
| 27 | `leads` | Student enquiries and prospects (`lead_code`, status, priority) |
| 28 | `lead_sources` | Acquisition channels (Website, Free Consultation, Social, Referral, etc.) |
| 29 | `lead_activities` | Calls, emails, WhatsApp, status changes, and notes |
| 30 | `follow_ups` | Scheduled staff follow-up tasks |
| 31 | `staff_assignments` | Active/historical assignment of staff to students and leads |

### 6. Application Management (`006_applications_tables.js`)
| # | Table | Purpose |
|---|-------|---------|
| 32 | `student_applications` | University course applications with unique `application_number` |
| 33 | `application_status_history` | Immutable status transition log per application |
| 34 | `application_documents` | Cloudinary-backed student/application documents with versioning |
| 35 | `document_reviews` | Reviewer decisions and comments history per document |
| 36 | `application_checklists` | Per-application checklist items and completion tracking |

### 7. Financial (`007_financial_tables.js`)
| # | Table | Purpose |
|---|-------|---------|
| 37 | `coupons` | Percentage or fixed-amount discount codes |
| 38 | `orders` | Checkout orders (`order_number`, subtotal, discount, tax, total) |
| 39 | `order_items` | Purchased services per order |
| 40 | `payments` | Razorpay/manual payments with unique `payment_reference` and `gateway_payment_id` |
| 41 | `refunds` | Refund requests and processed gateway refunds (`refund_reference`) |
| 42 | `invoices` | Tax/GST invoices (`invoice_number`, 1-to-1 with `orders`) |

### 8. Content (`008_content_tables.js`)
| # | Table | Purpose |
|---|-------|---------|
| 43 | `blog_posts` | Study abroad guides and articles |
| 44 | `testimonials` | Verified student success stories |
| 45 | `banners` | Admin-managed promotional banners by placement |
| 46 | `faqs` | Categorized frequently asked questions |
| 47 | `contact_messages` | Public contact form submissions |
| 48 | `newsletter_subscribers` | Email newsletter opt-ins (`email` unique) |

### 9. System (`009_system_tables.js`)
| # | Table | Purpose |
|---|-------|---------|
| 49 | `notifications` | In-app, email, SMS, and WhatsApp notification records |
| 50 | `admin_settings` | Key-value runtime configuration editable by admin |
| 51 | `audit_logs` | Security and admin action audit trail |
| 52 | `consent_records` | Terms, privacy, and marketing consent records |

---

## Running Migrations & Seeds

```bash
# Apply all pending migrations
npm run migrate

# Check migration status
npm run migrate:status

# Roll back last migration
npm run migrate:down

# Seed baseline RBAC, lead sources, service categories, and settings
npm run seed
```

> **Note:** Seed scripts intentionally insert **only** system/reference data (roles, permissions, lead sources, service categories, and default settings). No invented universities, courses, fees, or scholarships are inserted.
