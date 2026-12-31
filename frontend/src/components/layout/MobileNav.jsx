import { AnimatePresence, motion } from 'framer-motion';
import { Link, NavLink } from 'react-router-dom';
import { PUBLIC_NAV_LINKS } from './Navbar';
import { Button } from '../ui/Button';
import { useAppStore } from '../../store/useAppStore';

export function MobileNav() {
  const mobileMenuOpen = useAppStore((s) => s.mobileMenuOpen);
  const setMobileMenuOpen = useAppStore((s) => s.setMobileMenuOpen);

  return (
    <AnimatePresence>
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden border-t border-navy/8 bg-warm-white md:hidden"
        >
          <div className="space-y-1 px-4 py-4">
            {PUBLIC_NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-lavender-soft text-purple-accent font-semibold'
                      : 'text-navy-muted hover:bg-cream-soft hover:text-navy'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

            <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-navy/8">
              <Link to="/student" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" size="sm" className="w-full">
                  Student Portal
                </Button>
              </Link>
              <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="secondary" size="sm" className="w-full">
                  Admin CRM
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
