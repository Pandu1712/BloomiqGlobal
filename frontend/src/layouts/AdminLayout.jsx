import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  ClipboardList,
  CreditCard,
  FileCheck2,
  FileText,
  Globe2,
  GraduationCap,
  Image,
  KeyRound,
  MessageSquareQuote,
  RotateCcw,
  Settings,
  ShieldCheck,
  Tag,
  TrendingUp,
  UserCheck,
  Users
} from 'lucide-react';
import { ToastContainer } from '../components/ui/ToastContainer';
import { NotificationCenter } from '../components/common/NotificationCenter';

const ADMIN_LINKS = [
  { label: 'Overview', to: '/admin', icon: BarChart3, end: true },
  { label: 'Leads', to: '/admin/leads', icon: Users },
  { label: 'Students', to: '/admin/students', icon: GraduationCap },
  { label: 'Counsellors', to: '/admin/counsellors', icon: UserCheck },
  { label: 'Countries', to: '/admin/countries', icon: Globe2 },
  { label: 'Universities', to: '/admin/universities', icon: Building2 },
  { label: 'Courses', to: '/admin/courses', icon: BookOpen },
  { label: 'Services', to: '/admin/services', icon: Briefcase },
  { label: 'Appointments', to: '/admin/appointments', icon: Calendar },
  { label: 'Applications', to: '/admin/applications', icon: ClipboardList },
  { label: 'Documents', to: '/admin/documents', icon: FileCheck2 },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard },
  { label: 'Refunds', to: '/admin/refunds', icon: RotateCcw },
  { label: 'Coupons', to: '/admin/coupons', icon: Tag },
  { label: 'Blog', to: '/admin/blog', icon: FileText },
  { label: 'Testimonials', to: '/admin/testimonials', icon: MessageSquareQuote },
  { label: 'Banners', to: '/admin/banners', icon: Image },
  { label: 'Reports', to: '/admin/reports', icon: Award },
  { label: 'Analytics', to: '/admin/analytics', icon: TrendingUp },
  { label: 'Staff', to: '/admin/staff', icon: ShieldCheck },
  { label: 'Permissions', to: '/admin/permissions', icon: KeyRound },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: Activity }
];

export function AdminLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-warm-white lg:flex-row">
      <aside className="w-full border-b border-navy/8 bg-pastel-blue/45 p-4 lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:p-5">
        <Link to="/" className="flex items-center gap-2.5 pb-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-pastel-blue-border text-purple-accent">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-display text-base font-bold text-navy">BloomIQ Admin</span>
            <span className="block text-[11px] text-navy-muted">CRM &amp; Operations</span>
          </div>
        </Link>

        <nav
          aria-label="Admin dashboard navigation"
          className="flex gap-1.5 overflow-x-auto pb-2 lg:pb-0 lg:flex-col lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"
        >
          {ADMIN_LINKS.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-white text-purple-accent shadow-xs border border-pastel-blue-border font-semibold'
                    : 'text-navy-muted hover:bg-white/60 hover:text-navy'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-navy/8 bg-white/80 px-6 py-4 flex items-center justify-between gap-4">
          <p className="font-display text-sm font-semibold text-navy">
            Admin &amp; Staff Workspace
          </p>
          <div className="flex items-center gap-4 text-xs font-medium">
            <NotificationCenter />
            <Link to="/admin/login" className="text-navy-muted hover:text-purple-accent">
              Staff Sign In
            </Link>
            <Link to="/" className="text-purple-accent hover:underline">
              &larr; Public Site
            </Link>
          </div>
        </header>
        <main className="flex-1 p-6 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
