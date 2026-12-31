import { Link, NavLink, Outlet } from 'react-router-dom';
import { BookOpen, CreditCard, FileText, GraduationCap, LayoutDashboard, User } from 'lucide-react';
import { ToastContainer } from '../components/ui/ToastContainer';
import { NotificationCenter } from '../components/common/NotificationCenter';

const STUDENT_LINKS = [
  { label: 'Overview', to: '/student', icon: LayoutDashboard, end: true },
  { label: 'Applications', to: '/student/applications', icon: BookOpen },
  { label: 'Documents', to: '/student/documents', icon: FileText },
  { label: 'Payments', to: '/student/payments', icon: CreditCard },
  { label: 'Profile', to: '/student/profile', icon: User }
];

export function StudentLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-warm-white lg:flex-row">
      <aside className="w-full border-b border-navy/8 bg-lavender-soft/45 p-4 lg:w-64 lg:border-b-0 lg:border-r lg:p-6">
        <Link to="/" className="flex items-center gap-2.5 pb-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-lavender-border text-purple-accent">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-display text-base font-bold text-navy">
              BloomIQ Student
            </span>
            <span className="block text-[11px] text-navy-muted">Application Portal</span>
          </div>
        </Link>

        <nav
          aria-label="Student portal navigation"
          className="flex gap-1.5 overflow-x-auto lg:flex-col"
        >
          {STUDENT_LINKS.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white text-purple-accent shadow-xs border border-lavender-border font-semibold'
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

      <div className="flex-1 flex flex-col">
        <header className="border-b border-navy/8 bg-white/80 px-6 py-4 flex items-center justify-between gap-4">
          <p className="font-display text-sm font-semibold text-navy">Student Portal</p>
          <div className="flex items-center gap-3">
            <NotificationCenter />
            <Link to="/" className="text-xs font-medium text-purple-accent hover:underline">
              &larr; Back to Public Site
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
