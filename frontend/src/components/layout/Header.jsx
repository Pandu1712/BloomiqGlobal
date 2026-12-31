import { Link } from 'react-router-dom';
import { GraduationCap, Menu, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { Navbar } from './Navbar';
import { MobileNav } from './MobileNav';
import { useAppStore } from '../../store/useAppStore';

export function Header() {
  const mobileMenuOpen = useAppStore((s) => s.mobileMenuOpen);
  const toggleMobileMenu = useAppStore((s) => s.toggleMobileMenu);

  return (
    <header className="sticky top-0 z-30 border-b border-navy/8 bg-warm-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lavender-soft border border-lavender-border text-purple-accent">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-display text-lg font-bold leading-tight text-navy">
              BloomIQ Global
            </span>
            <span className="block text-[11px] font-medium text-navy-muted">
              International Education
            </span>
          </div>
        </Link>

        <Navbar />

        <div className="hidden items-center gap-2.5 lg:flex">
          <Link to="/student">
            <Button variant="outline" size="sm" type="button">
              Student Portal
            </Button>
          </Link>
          <Link to="/book-consultation">
            <Button variant="primary" size="sm" type="button">
              Book Free Call
            </Button>
          </Link>
        </div>

        <button
          type="button"
          onClick={toggleMobileMenu}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          className="inline-flex items-center justify-center rounded-xl border border-navy/10 bg-white p-2 text-navy hover:bg-lavender-soft/60 lg:hidden cursor-pointer"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <MobileNav />
    </header>
  );
}
