import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { StudentLayout } from '../layouts/StudentLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { HomePage } from '../pages/HomePage';
import { CardSkeleton } from '../components/ui/Skeleton';

const PlaceholderPage = lazy(() =>
  import('../pages/PlaceholderPage').then((m) => ({ default: m.PlaceholderPage }))
);
const CmsContentPage = lazy(() =>
  import('../pages/public/CmsContentPage').then((m) => ({ default: m.CmsContentPage }))
);
const CountriesPage = lazy(() =>
  import('../pages/public/CountriesPage').then((m) => ({ default: m.CountriesPage }))
);
const CountryDetailPage = lazy(() =>
  import('../pages/public/CountryDetailPage').then((m) => ({ default: m.CountryDetailPage }))
);
const UniversitiesPage = lazy(() =>
  import('../pages/public/UniversitiesPage').then((m) => ({ default: m.UniversitiesPage }))
);
const CompareUniversitiesPage = lazy(() =>
  import('../pages/public/CompareUniversitiesPage').then((m) => ({
    default: m.CompareUniversitiesPage
  }))
);
const UniversityDetailPage = lazy(() =>
  import('../pages/public/UniversityDetailPage').then((m) => ({ default: m.UniversityDetailPage }))
);
const CoursesPage = lazy(() =>
  import('../pages/public/CoursesPage').then((m) => ({ default: m.CoursesPage }))
);
const CourseDetailPage = lazy(() =>
  import('../pages/public/CourseDetailPage').then((m) => ({ default: m.CourseDetailPage }))
);
const ServicesPage = lazy(() =>
  import('../pages/public/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const ServiceDetailPage = lazy(() =>
  import('../pages/public/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage }))
);
const PricingPage = lazy(() =>
  import('../pages/public/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const BookConsultationPage = lazy(() =>
  import('../pages/public/BookConsultationPage').then((m) => ({ default: m.BookConsultationPage }))
);
const SuccessStoriesPage = lazy(() =>
  import('../pages/public/SuccessStoriesPage').then((m) => ({ default: m.SuccessStoriesPage }))
);
const BlogListPage = lazy(() =>
  import('../pages/public/BlogListPage').then((m) => ({ default: m.BlogListPage }))
);
const BlogDetailPage = lazy(() =>
  import('../pages/public/BlogDetailPage').then((m) => ({ default: m.BlogDetailPage }))
);
const FaqsPage = lazy(() =>
  import('../pages/public/FaqsPage').then((m) => ({ default: m.FaqsPage }))
);
const ContactPage = lazy(() =>
  import('../pages/public/ContactPage').then((m) => ({ default: m.ContactPage }))
);

const StudentLoginPage = lazy(() =>
  import('../pages/student/StudentLoginPage').then((m) => ({ default: m.StudentLoginPage }))
);
const StudentRegisterPage = lazy(() =>
  import('../pages/student/StudentRegisterPage').then((m) => ({ default: m.StudentRegisterPage }))
);
const StudentDashboardPage = lazy(() =>
  import('../pages/student/StudentDashboardPage').then((m) => ({ default: m.StudentDashboardPage }))
);
const StudentProfilePage = lazy(() =>
  import('../pages/student/StudentProfilePage').then((m) => ({ default: m.StudentProfilePage }))
);
const StudentApplicationsPage = lazy(() =>
  import('../pages/student/StudentApplicationsPage').then((m) => ({
    default: m.StudentApplicationsPage
  }))
);
const StudentDocumentsPage = lazy(() =>
  import('../pages/student/StudentDocumentsPage').then((m) => ({ default: m.StudentDocumentsPage }))
);
const StudentPaymentsPage = lazy(() =>
  import('../pages/student/StudentPaymentsPage').then((m) => ({ default: m.StudentPaymentsPage }))
);

const AdminLoginPage = lazy(() =>
  import('../pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminOverviewPage = lazy(() =>
  import('../pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminLeadsPage = lazy(() =>
  import('../pages/admin/AdminLeadsPage').then((m) => ({ default: m.AdminLeadsPage }))
);
const AdminApplicationsPage = lazy(() =>
  import('../pages/admin/AdminApplicationsPage').then((m) => ({
    default: m.AdminApplicationsPage
  }))
);
const AdminDocumentsPage = lazy(() =>
  import('../pages/admin/AdminDocumentsPage').then((m) => ({ default: m.AdminDocumentsPage }))
);
const AdminCataloguePage = lazy(() =>
  import('../pages/admin/AdminCataloguePage').then((m) => ({ default: m.AdminCataloguePage }))
);
const AdminServicesPage = lazy(() =>
  import('../pages/admin/AdminServicesPage').then((m) => ({ default: m.AdminServicesPage }))
);
const AdminStaffPage = lazy(() =>
  import('../pages/admin/AdminStaffPage').then((m) => ({ default: m.AdminStaffPage }))
);
const AdminPaymentsPage = lazy(() =>
  import('../pages/admin/AdminPaymentsPage').then((m) => ({ default: m.AdminPaymentsPage }))
);
const AdminResourcePage = lazy(() =>
  import('../pages/admin/AdminResourcePage').then((m) => ({ default: m.AdminResourcePage }))
);

function RouteFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 grid gap-5 sm:grid-cols-2">
      <CardSkeleton />
      <CardSkeleton />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/about"
            element={<CmsContentPage pageKey="about" breadcrumbLabel="About Us" />}
          />
          <Route
            path="/study-abroad"
            element={<CmsContentPage pageKey="study_abroad" breadcrumbLabel="Study Abroad" />}
          />
          <Route path="/countries" element={<CountriesPage />} />
          <Route path="/countries/:slug" element={<CountryDetailPage />} />
          <Route path="/universities" element={<UniversitiesPage />} />
          <Route path="/universities/compare" element={<CompareUniversitiesPage />} />
          <Route path="/universities/:slug" element={<UniversityDetailPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CourseDetailPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/book-consultation" element={<BookConsultationPage />} />
          <Route path="/success-stories" element={<SuccessStoriesPage />} />
          <Route path="/blog" element={<BlogListPage />} />
          <Route path="/blog/:slug" element={<BlogDetailPage />} />
          <Route path="/faqs" element={<FaqsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<StudentLoginPage />} />
          <Route path="/register" element={<StudentRegisterPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/privacy-policy"
            element={<CmsContentPage pageKey="privacy_policy" breadcrumbLabel="Privacy Policy" />}
          />
          <Route
            path="/terms-and-conditions"
            element={
              <CmsContentPage pageKey="terms_and_conditions" breadcrumbLabel="Terms & Conditions" />
            }
          />
          <Route
            path="/refund-policy"
            element={<CmsContentPage pageKey="refund_policy" breadcrumbLabel="Refund Policy" />}
          />
          <Route
            path="/cancellation-policy"
            element={
              <CmsContentPage pageKey="cancellation_policy" breadcrumbLabel="Cancellation Policy" />
            }
          />
          <Route
            path="/service-delivery-policy"
            element={
              <CmsContentPage
                pageKey="service_delivery_policy"
                breadcrumbLabel="Service Delivery Policy"
              />
            }
          />
          <Route
            path="/cookie-policy"
            element={<CmsContentPage pageKey="cookie_policy" breadcrumbLabel="Cookie Policy" />}
          />
          <Route
            path="/data-handling-policy"
            element={
              <CmsContentPage
                pageKey="data_handling_policy"
                breadcrumbLabel="Data Handling Policy"
              />
            }
          />
        </Route>

        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<StudentDashboardPage />} />
          <Route path="profile" element={<StudentProfilePage />} />
          <Route path="applications" element={<StudentApplicationsPage />} />
          <Route path="documents" element={<StudentDocumentsPage />} />
          <Route path="payments" element={<StudentPaymentsPage />} />
          <Route path="*" element={<PlaceholderPage title="Student Portal Section" />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="leads" element={<AdminLeadsPage />} />
          <Route
            path="students"
            element={
              <AdminResourcePage
                title="Students"
                description="Registered student accounts and profiles."
                resourceKey="students"
              />
            }
          />
          <Route
            path="counsellors"
            element={
              <AdminResourcePage
                title="Counsellors"
                description="Active counselling and advisory staff."
                resourceKey="counsellors"
              />
            }
          />
          <Route path="countries" element={<AdminCataloguePage defaultTab="countries" />} />
          <Route path="universities" element={<AdminCataloguePage defaultTab="universities" />} />
          <Route path="courses" element={<AdminCataloguePage defaultTab="courses" />} />
          <Route path="catalogue" element={<AdminCataloguePage defaultTab="countries" />} />
          <Route path="services" element={<AdminServicesPage />} />
          <Route
            path="appointments"
            element={
              <AdminResourcePage
                title="Appointments"
                description="Scheduled consultation sessions."
                resourceKey="appointments"
              />
            }
          />
          <Route path="applications" element={<AdminApplicationsPage />} />
          <Route path="documents" element={<AdminDocumentsPage />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route
            path="refunds"
            element={
              <AdminResourcePage
                title="Refunds"
                description="Processed and requested refunds."
                resourceKey="refunds"
              />
            }
          />
          <Route
            path="coupons"
            element={
              <AdminResourcePage
                title="Coupons"
                description="Promotional discount codes."
                resourceKey="coupons"
              />
            }
          />
          <Route
            path="blog"
            element={
              <AdminResourcePage
                title="Blog Posts"
                description="Published study abroad articles."
                resourceKey="blog"
              />
            }
          />
          <Route
            path="testimonials"
            element={
              <AdminResourcePage
                title="Testimonials"
                description="Verified student success stories."
                resourceKey="testimonials"
              />
            }
          />
          <Route
            path="banners"
            element={
              <AdminResourcePage
                title="Banners"
                description="Announcement and hero banners."
                resourceKey="banners"
              />
            }
          />
          <Route path="reports" element={<AdminOverviewPage />} />
          <Route path="analytics" element={<AdminOverviewPage />} />
          <Route path="staff" element={<AdminStaffPage />} />
          <Route
            path="permissions"
            element={
              <AdminResourcePage
                title="Roles & Permissions"
                description="RBAC roles and permission matrix."
                resourceKey="permissions"
              />
            }
          />
          <Route
            path="settings"
            element={
              <AdminResourcePage
                title="Admin Settings"
                description="Platform runtime configuration."
                resourceKey="settings"
              />
            }
          />
          <Route
            path="audit-logs"
            element={
              <AdminResourcePage
                title="Audit Logs"
                description="Security and administrative action logs."
                resourceKey="auditLogs"
              />
            }
          />
          <Route path="*" element={<PlaceholderPage title="Admin Workspace Section" />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
