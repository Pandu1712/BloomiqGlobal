import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { GraduationCap, Menu, Phone, Plane, X } from 'lucide-react';
import { Navbar } from './Navbar';
import { MobileNav } from './MobileNav';
import { useAppStore } from '../../store/useAppStore';

function PassportIllustration() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none hidden xl:flex items-center justify-center select-none shrink-0 pr-2 -my-1"
    >
      <img
        src="/navbar-travel-badge.jpg"
        alt=""
        className="h-12 w-12 object-contain mix-blend-multiply"
        loading="eager"
      />
    </div>
  );
}

export function Header() {
  const mobileMenuOpen = useAppStore((s) => s.mobileMenuOpen);
  const toggleMobileMenu = useAppStore((s) => s.toggleMobileMenu);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001
  });
  const lineWidth = useTransform(smoothProgress, (v) => `${Math.min(100, Math.max(0, v * 100))}%`);
  const planeLeft = useTransform(smoothProgress, (v) => `${Math.min(98, Math.max(2, v * 96 + 2))}%`);

  return (
    <header className="sticky top-0 z-30 bg-warm-white/85 backdrop-blur-xs py-2 px-3 sm:px-5">
      <div className="mx-auto max-w-[1380px]">
        <div className="relative flex items-center justify-between rounded-[20px] border border-[#E6DFFF] bg-gradient-to-r from-white via-white to-[#FBF9FF] shadow-[0_8px_26px_-8px_rgba(30,41,82,0.12)]">
          {/* Left Purple Boarding-Pass Stub */}
          <div className="flex items-center shrink-0">
            <div
              aria-hidden="true"
              className="relative hidden sm:flex items-center justify-center self-stretch w-10 xl:w-11 min-h-[56px] shrink-0 overflow-hidden rounded-l-[19px] bg-gradient-to-b from-[#9874F4] to-[#7C3AED] text-white"
            >
              <motion.div
                animate={{
                  y: [22, 0, 0, -24],
                  opacity: [0, 1, 1, 0],
                  scale: [0.85, 1, 1, 0.9]
                }}
                transition={{
                  duration: 3.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  times: [0, 0.26, 0.72, 1]
                }}
                className="flex flex-col items-center"
              >
                <Plane className="h-5 w-5 -rotate-45 fill-white/25" />
                <span className="mt-0.5 h-2.5 w-[1.5px] rounded-full bg-gradient-to-b from-white/70 to-transparent" />
              </motion.div>
              {/* Serrated Ticket Perforation Edge */}
              <svg
                viewBox="0 0 8 64"
                preserveAspectRatio="none"
                className="absolute -right-[1px] top-0 h-full w-2 text-white"
              >
                <path
                  d="M8,0 L8,64 L2,64 A3,3 0 0,1 2,58 A3,3 0 0,1 2,52 A3,3 0 0,1 2,46 A3,3 0 0,1 2,40 A3,3 0 0,1 2,34 A3,3 0 0,1 2,28 A3,3 0 0,1 2,22 A3,3 0 0,1 2,16 A3,3 0 0,1 2,10 A3,3 0 0,1 2,4 L8,0 Z"
                  fill="currentColor"
                />
              </svg>
            </div>

            <Link to="/" className="flex items-center gap-2 px-3 py-2 sm:pl-3.5 sm:pr-2 shrink-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3EEFF] border border-[#E3D8FF] text-[#7C3AED] shadow-2xs shrink-0">
                <GraduationCap className="h-4.5 w-4.5" />
              </div>
              <div className="whitespace-nowrap">
                <span className="block font-display text-[15px] xl:text-[16px] font-bold leading-tight text-navy">
                  BloomIQ Global
                </span>
                <span className="block text-[10.5px] font-medium text-navy-muted">
                  International Education
                </span>
              </div>
            </Link>
          </div>

          <Navbar />

          <div className="flex items-center gap-1.5 pr-2.5 sm:pr-3 lg:pr-1.5 shrink-0">
            {/* Dashed Boarding-Pass Divider + CTA Buttons */}
            <div className="hidden items-center gap-2 lg:flex lg:border-l lg:border-dashed lg:border-[#D7CEFB] lg:pl-3">
              <Link
                to="/student"
                className="inline-flex items-center justify-center rounded-xl border border-[#DDD6FE] bg-white px-3 xl:px-3.5 py-1.5 text-xs xl:text-[13px] font-semibold text-navy transition-colors hover:bg-[#FAF7FF] hover:border-[#C4B5FD] whitespace-nowrap"
              >
                Student Portal
              </Link>
              <Link
                to="/book-consultation"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#6D28D9] px-3 xl:px-3.5 py-1.5 text-xs xl:text-[13px] font-semibold text-white shadow-[0_4px_12px_-2px_rgba(124,58,237,0.4)] transition-all hover:brightness-105 whitespace-nowrap"
              >
                <Phone className="h-3.5 w-3.5 fill-current" />
                <span>Book Free Call</span>
              </Link>
            </div>

            <PassportIllustration />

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
        </div>

        {/* Scroll-Progress Flight Line + 3D Airplane */}
        <div
          aria-hidden="true"
          className="relative mx-3 mt-2 h-[3px] rounded-full bg-[#EDE7FF]/90"
        >
          <motion.div
            style={{ width: lineWidth }}
            className="h-full rounded-full bg-gradient-to-r from-[#A78BFA] via-[#7C3AED] to-[#6D28D9] shadow-[0_0_8px_rgba(124,58,237,0.45)]"
          />
          <motion.img
            src="/hero-airplane.png"
            alt=""
            style={{ left: planeLeft }}
            className="pointer-events-none absolute top-1/2 h-4 sm:h-5 w-auto -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_4px_8px_rgba(22,32,68,0.2)]"
          />
        </div>
      </div>

      <MobileNav />
    </header>
  );
}
