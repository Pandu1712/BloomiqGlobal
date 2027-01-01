import { Fragment } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, FileText, Home, Landmark, Layers, MapPin, Plane, Tag } from 'lucide-react';

export const PUBLIC_NAV_LINKS = [
  { label: 'Home', to: '/', icon: Home, end: true },
  { label: 'Study Abroad', to: '/study-abroad', icon: Plane },
  { label: 'Countries', to: '/countries', icon: MapPin },
  { label: 'Universities', to: '/universities', icon: Landmark },
  { label: 'Courses', to: '/courses', icon: BookOpen },
  { label: 'Services', to: '/services', icon: Layers },
  { label: 'Pricing', to: '/pricing', icon: Tag },
  { label: 'Blog', to: '/blog', icon: FileText }
];

export function Navbar() {
  return (
    <nav aria-label="Primary navigation" className="hidden items-center lg:flex">
      {PUBLIC_NAV_LINKS.map((link, index) => {
        const Icon = link.icon;
        return (
          <Fragment key={link.to}>
            {index > 0 && <span aria-hidden="true" className="h-5 w-px bg-[#E8E2FA] mx-0.5 xl:mx-1" />}
            <NavLink
              to={link.to}
              end={Boolean(link.end)}
              className="group relative flex flex-col items-center justify-center rounded-2xl px-2 xl:px-2.5 py-1.5 text-[11.5px] xl:text-[12px] font-medium whitespace-nowrap transition-colors"
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-bubble"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-2xl border border-[#D7C6FF] bg-gradient-to-b from-[#FAF7FF] via-[#F2EAFF] to-[#E9DFFE] shadow-[0_6px_16px_-4px_rgba(124,58,237,0.28),inset_0_1px_0_rgba(255,255,255,0.95)]"
                    />
                  )}

                  {!isActive && (
                    <span className="absolute inset-0 rounded-2xl bg-[#FAF7FF] opacity-0 transition-opacity duration-150 group-hover:opacity-100" />
                  )}

                  <span className="relative z-10 flex flex-col items-center gap-1">
                    <Icon
                      className={`h-4 w-4 transition-transform duration-150 ${isActive
                        ? 'text-[#6D28D9] scale-110'
                        : 'text-[#7C3AED] group-hover:-translate-y-0.5'
                        }`}
                      strokeWidth={isActive ? 2.1 : 1.85}
                    />
                    <span
                      className={
                        isActive
                          ? 'font-semibold text-[#5B21B6]'
                          : 'text-navy/90 group-hover:text-[#6D28D9]'
                      }
                    >
                      {link.label}
                    </span>
                  </span>

                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="relative z-10 mt-0.5 h-[3px] w-4 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#6D28D9]"
                    />
                  )}
                </>
              )}
            </NavLink>
          </Fragment>
        );
      })}
    </nav>
  );
}
