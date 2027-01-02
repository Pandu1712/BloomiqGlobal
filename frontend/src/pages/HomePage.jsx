import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowRight,
  Search,
  Award,
  Calendar,
  CheckCircle2,
  ChevronsRight,
  Compass,
  FileCheck2,
  FileText,
  GraduationCap,
  HeartHandshake,
  Instagram,
  MapPin,
  MessageCircle,
  Plane,
  PlaneTakeoff,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react';
import { HeroSection } from '../components/common/HeroSection';
import { ProcessStepIllustration } from '../components/common/ProcessStepIllustration';
import { SeoHead } from '../components/common/SeoHead';
import { CountryCard } from '../components/cards/CountryCard';
import { UniversityCard } from '../components/cards/UniversityCard';
import { CourseCard } from '../components/cards/CourseCard';
import { ServiceCard } from '../components/cards/ServiceCard';
import { TestimonialCard } from '../components/cards/TestimonialCard';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { CardSkeleton } from '../components/ui/Skeleton';
import { Input } from '../components/forms/FormControls';
import { publicApi } from '../services/publicApi';
import { useAppStore } from '../store/useAppStore';

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Discovery & Profile Review',
    desc: 'Share your academic background, test scores, and budget with our counsellors.',
    icon: Users
  },
  {
    step: '02',
    title: 'Shortlisting & Strategy',
    desc: 'Receive a curated shortlist of countries, universities, and intakes.',
    icon: GraduationCap
  },
  {
    step: '03',
    title: 'Applications & Documents',
    desc: 'Submit polished SOPs, LORs, and verified transcripts through your portal.',
    icon: FileText
  },
  {
    step: '04',
    title: 'Offers, Visa & Departure',
    desc: 'Navigate offer letters, scholarships, student visas, and pre-departure prep.',
    icon: Plane
  }
];

const WHY_BLOOMIQ = [
  {
    title: 'Transparent Guidance',
    desc: 'Verified university & fee data directly from official sources.',
    icon: ShieldCheck,
    image: '/why-1.png?v=2'
  },
  {
    title: 'Personalized Matching',
    desc: 'Course shortlists aligned to your career goals and budget.',
    icon: Compass,
    image: '/why-2.png?v=2'
  },
  {
    title: 'End-to-End Portal',
    desc: 'Track every application status, document review, and payment in one place.',
    icon: FileCheck2,
    image: '/why-3.png?v=2'
  },
  {
    title: 'India-Wide Support',
    desc: 'Dedicated counsellors supporting students across every Indian city.',
    icon: HeartHandshake,
    image: '/why-4.png?v=2'
  }
];

const newsletterSchema = z.object({
  email: z.string().trim().email('Enter a valid email address')
});

function SectionHeader({ eyebrow, title, subtitle, linkTo, linkLabel }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-start gap-3.5">
        <span
          aria-hidden="true"
          className="mt-1 h-10 w-1.5 shrink-0 rounded-full bg-gradient-to-b from-[#8B5CF6] to-[#6D28D9]"
        />
        <div>
          {eyebrow && (
            <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#7C3AED]">
              {eyebrow}
            </span>
          )}
          <h2 className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-navy sm:text-[28px]">
            {title}
          </h2>
          {subtitle && <p className="mt-1 text-sm text-navy-muted">{subtitle}</p>}
        </div>
      </div>
      {linkTo && linkLabel && (
        <Link
          to={linkTo}
          className="inline-flex items-center gap-1 rounded-full border border-[#DDD6FE] bg-[#FAF8FF] px-4 py-1.5 text-xs font-semibold text-[#6D28D9] transition-colors hover:bg-[#F3EEFF]"
        >
          {linkLabel} &rarr;
        </Link>
      )}
    </div>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const addToast = useAppStore((s) => s.addToast);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTarget, setSearchTarget] = useState('courses');

  const { data: homeData, isLoading } = useQuery({
    queryKey: ['public-home'],
    queryFn: publicApi.getHomeData,
    staleTime: 60 * 1000
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({ resolver: zodResolver(newsletterSchema) });

  const newsletterMutation = useMutation({
    mutationFn: publicApi.subscribeNewsletter,
    onSuccess: (res) => {
      addToast({ title: 'Subscribed', message: res.message, type: 'success' });
      reset();
    },
    onError: (err) => {
      addToast({ title: 'Subscription failed', message: err.message, type: 'error' });
    }
  });

  const heroBanner = homeData?.banners?.find((b) => b.placement === 'home_hero');
  const countries = homeData?.countries || [];
  const universities = homeData?.universities || [];
  const courses = homeData?.courses || [];
  const services = homeData?.services || [];
  const testimonials = homeData?.testimonials || [];
  const scholarships = homeData?.scholarships || [];
  const settings = homeData?.settings || {};
  const showPopularDestinations = settings['home.show_popular_destinations'] !== 'false';
  const showFeaturedUniversities = settings['home.show_featured_universities'] !== 'false';
  const showPopularCourses = settings['home.show_popular_courses'] !== 'false';
  const showConsultancyServices = settings['home.show_consultancy_services'] !== 'false';
  const showSuccessStories = settings['home.show_success_stories'] !== 'false';

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(`/${searchTarget}${q ? `?q=${encodeURIComponent(q)}` : ''}`);
  };

  return (
    <>
      <SeoHead
        title="BloomIQ Global — International Education Consultancy"
        description="Discover study abroad countries, verified universities, courses, scholarships, and expert counselling across India."
        canonicalPath="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'BloomIQ Global',
          url: typeof window !== 'undefined' ? window.location.origin : 'https://bloomiqglobal.com',
          sameAs: [settings['social.instagram_url'] || 'https://instagram.com/bloomiqglobal']
        }}
      />
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FAF8FF] via-white to-[#F2ECFF]">
        {/* Subtle Dotted World Map Background */}
        <motion.img
          src="/hero-world-map.jpg"
          alt=""
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 0.7, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute -right-8 -top-2 h-[320px] w-[580px] sm:h-[380px] sm:w-[760px] object-contain mix-blend-multiply"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-4 pt-3 pb-10 sm:px-8 sm:pt-4 sm:pb-12">
          <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Left Copy & CTAs (Kinetic Typography) */}
            <div className="lg:col-span-5 space-y-3.5 sm:space-y-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              >
                <Badge tone="lavender">International Education Consultancy · India</Badge>
              </motion.div>

              <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-navy sm:text-4xl lg:text-[41px]">
                {heroBanner?.title ? (
                  heroBanner.title
                ) : (
                  <>
                    <motion.span
                      className="inline-block"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    >
                      Your global degree, planned with{' '}
                    </motion.span>{' '}
                    <motion.span
                      className="relative inline-block text-[#7C3AED]"
                      initial={{ opacity: 0, scale: 0.9, y: 14 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{
                        type: 'spring',
                        stiffness: 300,
                        damping: 22,
                        delay: 0.14
                      }}
                    >
                      clarity and care.
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 220 14"
                        fill="none"
                        className="absolute -bottom-2 left-0 w-full h-3 text-[#7C3AED]"
                      >
                        <motion.path
                          d="M3 10C58 2 142 2 217 8"
                          stroke="currentColor"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ duration: 0.65, delay: 0.3, ease: 'easeOut' }}
                        />
                      </svg>
                    </motion.span>
                  </>
                )}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-lg text-sm sm:text-[15px] leading-relaxed text-navy-muted"
              >
                {heroBanner?.subtitle ||
                  'BloomIQ Global guides students across India through country discovery, university shortlisting, applications, scholarships, and visa readiness.'}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-wrap items-center gap-2.5 pt-0.5"
              >
                <Button
                  variant="primary"
                  size="lg"
                  type="button"
                  onClick={() => navigate(heroBanner?.cta_url || '/countries')}
                  className="gap-2 shadow-[0_10px_24px_-6px_rgba(124,58,237,0.45)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>{heroBanner?.cta_label || 'Explore Destinations'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  type="button"
                  onClick={() => navigate('/book-consultation')}
                  className="gap-2 bg-white border-navy/15 transition-transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Calendar className="h-4 w-4 text-[#7C3AED]" />
                  <span>Book Free Consultation</span>
                </Button>
              </motion.div>
            </div>

            {/* Right Visual Collage + Floating Search & Trust Cards */}
            <div className="lg:col-span-7 relative pt-1 sm:pt-2">
              {/* Top-Right Realistic Airplane (PNG) + Dashed Flight Arc + MapPin */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute right-0 top-0 left-24 h-20 z-20"
              >
                <svg viewBox="0 0 360 80" fill="none" className="w-full h-full overflow-visible">
                  <path
                    d="M35 64 Q 135 28, 342 14"
                    stroke="#8B5CF6"
                    strokeOpacity="0.45"
                    strokeWidth="1.8"
                    strokeDasharray="4 4"
                  />
                </svg>
                <motion.img
                  src="/hero-airplane.png"
                  alt=""
                  animate={{
                    x: [-14, 12, -14],
                    y: [5, -6, 5],
                    rotate: [-2, 1.5, -2]
                  }}
                  transition={{
                    duration: 4.6,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                  className="absolute right-14 -top-1 w-36 md:w-40 object-contain drop-shadow-[0_10px_18px_rgba(22,32,68,0.16)]"
                />
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 20, delay: 0.35 }}
                  className="absolute right-1 top-0 flex h-8 w-8 items-center justify-center rounded-full bg-[#7C3AED]/12 text-[#7C3AED]"
                >
                  <span className="absolute inset-0 rounded-full bg-[#7C3AED]/20 animate-ping" />
                  <MapPin className="relative h-5 w-5 fill-[#7C3AED]/20" />
                </motion.div>
              </div>

              {/* Student Portrait + University Campus Row (Liquid Transitions & Pop-in) */}
              <div className="relative flex items-end justify-center lg:justify-start pt-3 sm:pt-6">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 18 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    borderTopLeftRadius: ['115px', '126px', '115px'],
                    borderTopRightRadius: ['115px', '104px', '115px']
                  }}
                  transition={{
                    opacity: { duration: 0.5, delay: 0.1 },
                    scale: { type: 'spring', stiffness: 260, damping: 22, delay: 0.1 },
                    y: { type: 'spring', stiffness: 260, damping: 22, delay: 0.1 },
                    borderTopLeftRadius: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
                    borderTopRightRadius: { duration: 6, repeat: Infinity, ease: 'easeInOut' }
                  }}
                  className="relative z-10 w-[195px] sm:w-[230px] shrink-0 overflow-hidden rounded-t-[115px] rounded-b-[24px] bg-gradient-to-b from-[#DDD0FF] via-[#E9DFFE] to-[#F3EEFF]"
                >
                  <img
                    src="/hero-student-portrait.jpg"
                    alt="Smiling Indian student preparing for international university studies"
                    className="aspect-[3/4] w-full object-cover object-top mix-blend-multiply"
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.9, x: 18 }}
                  animate={{ opacity: 1, scale: 1, x: 0, y: [0, -4, 0] }}
                  transition={{
                    opacity: { duration: 0.5, delay: 0.18 },
                    scale: { type: 'spring', stiffness: 260, damping: 22, delay: 0.18 },
                    x: { type: 'spring', stiffness: 260, damping: 22, delay: 0.18 },
                    y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }
                  }}
                  style={{ borderRadius: '88px 42px 76px 28px / 64px 52px 72px 28px' }}
                  className="hidden sm:block relative z-10 -ml-10 mb-20 w-[245px] md:w-[295px] overflow-hidden border-[5px] border-white bg-white shadow-[0_22px_46px_-14px_rgba(22,32,68,0.24)]"
                >
                  <img
                    src="/hero-university-campus.jpg"
                    alt="Prestigious international university campus courtyard"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </motion.div>
              </div>

              {/* Floating Search Card + Tilted Passport + Trust Bar */}
              <div className="relative z-20 -mt-14 sm:-mt-20 sm:ml-20 lg:ml-24">
                {/* Tilted Passport Accent (Pop-in) */}
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.65, rotate: -24, y: 12 }}
                  animate={{ opacity: 1, scale: 1, rotate: -12, y: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.4 }}
                  className="pointer-events-none hidden sm:block absolute -left-20 -bottom-2 drop-shadow-[0_12px_20px_rgba(22,32,68,0.26)]"
                >
                  <svg width="64" height="82" viewBox="0 0 64 82" fill="none">
                    <g transform="translate(18 2) rotate(12)">
                      <rect x="0" y="0" width="32" height="44" rx="4" fill="#EDE9FE" stroke="#C4B5FD" />
                      <rect x="5" y="6" width="20" height="4" rx="2" fill="#8B5CF6" fillOpacity="0.6" />
                      <line x1="3" y1="22" x2="29" y2="22" stroke="#C4B5FD" strokeDasharray="2 2" />
                    </g>
                    <g transform="translate(6 14)">
                      <rect x="0" y="0" width="46" height="62" rx="6" fill="#1B2854" />
                      <rect x="3" y="3" width="40" height="56" rx="4" stroke="#E5C158" strokeOpacity="0.3" />
                      <text
                        x="23"
                        y="17"
                        textAnchor="middle"
                        fill="#F3D37A"
                        fontSize="6.5"
                        fontWeight="700"
                        letterSpacing="0.8"
                        fontFamily="sans-serif"
                      >
                        PASSPORT
                      </text>
                      <circle cx="23" cy="34" r="9.5" stroke="#F3D37A" strokeWidth="1.2" />
                      <ellipse cx="23" cy="34" rx="4.5" ry="9.5" stroke="#F3D37A" strokeWidth="1" />
                      <line x1="13.5" y1="34" x2="32.5" y2="34" stroke="#F3D37A" strokeWidth="1" />
                      <rect x="17" y="49" width="12" height="2.5" rx="1.2" fill="#F3D37A" fillOpacity="0.85" />
                    </g>
                  </svg>
                </motion.div>

                {/* Study Abroad Search Floating Card (Pop-in + Liquid Tab Pill) */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.92, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.28 }}
                  className="rounded-2xl border border-[#E6DFFF] bg-white/98 p-3 shadow-[0_18px_42px_-12px_rgba(22,32,68,0.18)]"
                >
                  <form onSubmit={handleSearch} className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#6D28D9]">
                        Study Abroad Search
                      </span>
                      <div className="flex gap-1.5">
                        {['courses', 'universities'].map((target) => {
                          const active = searchTarget === target;
                          return (
                            <button
                              key={target}
                              type="button"
                              onClick={() => setSearchTarget(target)}
                              className={`relative rounded-xl px-3.5 py-1 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                                active
                                  ? 'text-white'
                                  : 'bg-[#FAF8FF] text-navy-muted border border-navy/10 hover:text-navy'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="hero-search-pill"
                                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                                  className="absolute inset-0 rounded-xl bg-[#7C3AED] shadow-xs"
                                />
                              )}
                              <span className="relative z-10">{target}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-navy-muted" />
                        <Input
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={`Search ${searchTarget}...`}
                          className="pl-10 bg-white"
                          aria-label="Search study abroad catalogue"
                        />
                      </div>
                      <Button type="submit" variant="primary" className="sm:shrink-0">
                        Search Catalogue
                      </Button>
                    </div>
                  </form>
                </motion.div>

                {/* Trust Bar Floating Card (Pop-in) */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.36 }}
                  className="mt-2 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-navy/10 rounded-2xl border border-[#E6DFFF] bg-white/98 px-3 py-2 shadow-[0_12px_28px_-10px_rgba(22,32,68,0.14)]"
                >
                  <div className="flex items-center gap-2 px-2 py-1">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#7C3AED]" />
                    <span className="text-[11px] font-semibold text-navy leading-tight">
                      Verified Official Data
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-2 py-1">
                    <Users className="h-4 w-4 shrink-0 text-[#7C3AED]" />
                    <span className="text-[11px] font-semibold text-navy leading-tight">
                      Dedicated India Counsellors
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-2 py-1">
                    <MapPin className="h-4 w-4 shrink-0 text-[#7C3AED]" />
                    <span className="text-[11px] font-semibold text-navy leading-tight">
                      Live Application Tracking
                    </span>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Flowing Lavender Wave (Liquid Drift) */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          animate={{ y: [0, 3, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute bottom-0 left-0 h-9 sm:h-12 w-full text-[#EDE5FF]"
        >
          <path
            d="M0,42 C240,80 480,10 720,42 C960,74 1200,18 1440,46 L1440,80 L0,80 Z"
            fill="currentColor"
          />
        </motion.svg>
      </section>

      {/* Popular Destinations */}
      {showPopularDestinations && (
      <section className="mx-auto max-w-[1320px] px-4 py-12 sm:px-8">
        <SectionHeader
          eyebrow="Study Destinations"
          title="Popular Destinations"
          subtitle="Featured countries configured in the BloomIQ Global catalogue."
          linkTo="/countries"
          linkLabel="View all countries"
        />
        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : countries.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {countries.map((c) => (
              <CountryCard
                key={c.id}
                country={c}
                onSelect={(item) => navigate(`/countries/${item.slug}`)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No featured destinations yet"
            description="Destinations published by the admin team will appear here."
          />
        )}
      </section>
      )}

      {/* Featured Universities */}
      {showFeaturedUniversities && (
      <section className="mx-auto max-w-[1320px] px-4 py-12 sm:px-8">
        <SectionHeader
          eyebrow="Global Partners"
          title="Featured Universities"
          subtitle="Verified partner and global institutions."
          linkTo="/universities"
          linkLabel="All universities"
        />
        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : universities.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {universities.map((u) => (
              <UniversityCard
                key={u.id}
                university={u}
                onSelect={(item) => navigate(`/universities/${item.slug}`)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No featured universities yet"
            description="Verified universities added via Admin CMS will appear here."
          />
        )}
      </section>
      )}

      {/* Popular Courses */}
      {showPopularCourses && (
      <section className="mx-auto max-w-[1320px] px-4 py-12 sm:px-8">
        <SectionHeader
          eyebrow="Degree Programs"
          title="Popular Courses"
          subtitle="Explore undergraduate, postgraduate, and MBA programs."
          linkTo="/courses"
          linkLabel="Browse all courses"
        />
        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : courses.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((co) => (
              <CourseCard
                key={co.id}
                course={co}
                onSelect={(item) => navigate(`/courses/${item.slug}`)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No courses published yet"
            description="Courses added to the MySQL catalogue will appear here."
          />
        )}
      </section>
      )}

      {/* Our Services */}
      {showConsultancyServices && (
      <section className="mx-auto max-w-[1320px] px-4 py-12 sm:px-8">
        <SectionHeader
          eyebrow="Expert Support"
          title="Our Consultancy Services"
          subtitle="Free discovery calls and structured admissions packages."
          linkTo="/services"
          linkLabel="View all services"
        />
        {services.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <ServiceCard
                key={s.id}
                service={s}
                onAction={(item) => navigate(`/services/${item.slug}`)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Consultancy services"
            description="Book a free 1-on-1 discovery consultation or view our pricing plans."
            actionLabel="Book Free Consultation"
            onAction={() => navigate('/book-consultation')}
          />
        )}
      </section>
      )}

      {/* How the Process Works */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FAF8FF] via-[#F6F1FF] to-[#EFE8FF] pt-12 pb-18">
        <img
          src="/hero-world-map.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-0 h-60 w-[520px] object-contain opacity-55 mix-blend-multiply"
        />

        {/* Top-Right Airplane + Dashed Flight Arc */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute right-10 top-4 w-[420px] h-24 z-10"
        >
          <svg viewBox="0 0 420 90" fill="none" className="w-full h-full overflow-visible">
            <path
              d="M35 70 Q 170 28, 395 44"
              stroke="#8B5CF6"
              strokeOpacity="0.45"
              strokeWidth="1.8"
              strokeDasharray="4 4"
            />
          </svg>
          <motion.img
            src="/hero-airplane.png"
            alt=""
            animate={{ x: [-10, 10, -10], y: [3, -4, 3] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-6 -top-1 w-32 object-contain drop-shadow-[0_8px_14px_rgba(22,32,68,0.16)]"
          />
          <MapPin className="absolute right-14 top-5 h-5 w-5 text-[#7C3AED] fill-[#7C3AED]/20" />
          <MapPin className="absolute right-2 top-9 h-4 w-4 text-[#7C3AED] fill-[#7C3AED]/20" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-8">
          <div className="mb-8 max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-[#DDD6FE] bg-[#EDE5FF] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6D28D9]">
              4-STEP JOURNEY
            </span>
            <h2 className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              How the{' '}
              <span className="relative inline-block text-[#7C3AED]">
                process
                <svg
                  aria-hidden="true"
                  viewBox="0 0 140 12"
                  fill="none"
                  className="absolute -bottom-1.5 left-0 w-full h-2.5 text-[#7C3AED]"
                >
                  <path
                    d="M3 9C40 2 98 2 137 7"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{' '}
              works
            </h2>
            <p className="mt-2 text-sm text-navy-muted">
              Structured milestones from profile review to pre-departure.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-end">
            {PROCESS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="contents">
                  <div className="flex flex-col items-center">
                    <ProcessStepIllustration step={item.step} />
                    <div className="relative z-10 mt-3 w-full rounded-2xl border border-[#E5DCFF] bg-white p-5 pt-6 shadow-[0_14px_34px_-12px_rgba(22,32,68,0.12)]">
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#6D28D9] px-4 py-1 font-display text-xs font-bold text-white shadow-sm whitespace-nowrap">
                        Step {item.step}
                      </span>
                      <div className="flex items-center gap-3 pb-2.5 border-b border-navy/8">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F3EEFF] border border-[#E4D9FF] text-[#7C3AED]">
                          <Icon className="h-4.5 w-4.5" />
                        </span>
                        <h3 className="font-display text-[15px] font-bold leading-snug text-navy">
                          {item.title}
                        </h3>
                      </div>
                      <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-navy-muted">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  {idx < PROCESS_STEPS.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="hidden lg:flex items-center justify-center pb-20 text-[#7C3AED]"
                    >
                      <ChevronsRight className="h-6 w-6" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <svg
          aria-hidden="true"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 h-10 sm:h-14 w-full text-warm-white"
        >
          <path
            d="M0,36 C320,70 640,6 960,38 C1180,58 1340,26 1440,34 L1440,70 L0,70 Z"
            fill="currentColor"
          />
        </svg>
      </section>

      {/* Why Choose BloomIQ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FAF8FF] via-[#F6F2FF] to-[#EFE9FF] pt-12 pb-18">
        {/* Top-Right Dotted World Map */}
        <img
          src="/hero-world-map.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-0 h-56 w-[480px] object-contain opacity-55 mix-blend-multiply"
        />

        {/* Top-Right Airplane + Dashed Flight Arc + Map Pins */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute right-8 top-4 w-[440px] h-24 z-10"
        >
          <svg viewBox="0 0 440 90" fill="none" className="w-full h-full overflow-visible">
            <path
              d="M30 62 Q 185 18, 418 52"
              stroke="#8B5CF6"
              strokeOpacity="0.45"
              strokeWidth="1.8"
              strokeDasharray="4 4"
            />
          </svg>
          <motion.img
            src="/hero-airplane.png"
            alt=""
            animate={{ x: [-8, 10, -8], y: [3, -4, 3] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-6 -top-1 w-32 object-contain drop-shadow-[0_8px_14px_rgba(22,32,68,0.16)]"
          />
          <MapPin className="absolute right-44 top-10 h-5 w-5 text-[#7C3AED] fill-[#7C3AED]/20" />
          <MapPin className="absolute right-28 top-3 h-5 w-5 text-[#7C3AED] fill-[#7C3AED]/20" />
          <MapPin className="absolute right-12 top-6 h-4 w-4 text-[#7C3AED] fill-[#7C3AED]/20" />
          <MapPin className="absolute right-2 top-11 h-4 w-4 text-[#7C3AED] fill-[#7C3AED]/20" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-8">
          <div className="mb-8 max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-[#DDD6FE] bg-[#EDE5FF] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6D28D9]">
              OUR PROMISE
            </span>
            <h2 className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              Why choose{' '}
              <span className="relative inline-block text-[#7C3AED]">
                BloomIQ Global
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 12"
                  fill="none"
                  className="absolute -bottom-1.5 left-0 w-full h-2.5 text-[#7C3AED]"
                >
                  <path
                    d="M3 9C60 2 156 2 217 7"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
            <p className="mt-2 text-sm text-navy-muted">
              Student-first international education counselling across India.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_BLOOMIQ.map(({ title, desc, icon: Icon, image }) => (
              <div
                key={title}
                className="group relative flex min-h-[250px] flex-col overflow-hidden rounded-3xl border border-[#E5DCFF] bg-white p-5 shadow-[0_14px_34px_-14px_rgba(22,32,68,0.14)] transition-transform duration-200 hover:-translate-y-1"
              >
                {/* Header */}
                <div className="relative z-10 flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1EBFF] border border-[#E1D5FF] text-[#7C3AED]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-[17px] font-extrabold leading-tight text-navy">
                    {title}
                  </h3>
                </div>

                {/* Purple short accent dash */}
                <span
                  aria-hidden="true"
                  className="relative z-10 my-3 h-[2.5px] w-7 rounded-full bg-[#7C3AED]"
                />

                {/* Description */}
                <p className="relative z-10 max-w-[155px] text-[13px] leading-relaxed text-navy-muted">
                  {desc}
                </p>

                {/* Soft Lavender Decorative Corner Arc */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -right-10 h-44 w-44 rounded-full bg-[#EFE8FF]/65"
                />

                {/* Realistic 3D Corner Illustration */}
                <img
                  src={image}
                  alt={title}
                  loading="lazy"
                  className="pointer-events-none relative z-[5] self-end -mr-2 -mb-3 mt-auto h-36 w-40 object-contain object-right-bottom transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>

        <svg
          aria-hidden="true"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 h-10 sm:h-14 w-full text-warm-white"
        >
          <path
            d="M0,36 C320,70 640,6 960,38 C1180,58 1340,26 1440,34 L1440,70 L0,70 Z"
            fill="currentColor"
          />
        </svg>
      </section>

      {/* Scholarships Information */}
      <section className="mx-auto max-w-[1320px] px-4 py-10 sm:px-8">
        <Card tone="mint" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-mint-border text-purple-accent">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-navy">
                  Scholarships &amp; Funding
                </h2>
                <p className="text-sm text-navy-muted">
                  Official merit, university, and government scholarship opportunities.
                </p>
              </div>
            </div>
            <Link to="/countries">
              <Button variant="outline" size="sm">
                Explore by Country
              </Button>
            </Link>
          </div>
          {scholarships.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {scholarships.map((sc) => (
                <div key={sc.id} className="rounded-xl bg-white p-4 border border-mint-border">
                  <p className="font-display text-sm font-bold text-navy">{sc.title}</p>
                  <p className="mt-1 text-xs text-navy-muted">
                    {[sc.country_name, sc.university_name, sc.funding_type]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-navy-muted">
              Verified scholarships added by our team will be listed here.
            </p>
          )}
        </Card>
      </section>

      {/* Student Success Stories */}
      {showSuccessStories && (
      <section className="mx-auto max-w-[1320px] px-4 py-12 sm:px-8">
        <SectionHeader
          eyebrow="Alumni & Admits"
          title="Student Success Stories"
          subtitle="Real journeys from students across India."
          linkTo="/success-stories"
          linkLabel="All stories"
        />
        {testimonials.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t) => (
              <TestimonialCard key={t.id} testimonial={t} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Success stories coming soon"
            description="Published student testimonials will appear here."
          />
        )}
      </section>
      )}

      {/* Free Consultation CTA + Instagram & WhatsApp + Newsletter */}
      <section className="mx-auto max-w-[1320px] px-4 pt-6 pb-16 sm:px-8 space-y-8">
        <Card
          tone="lavender"
          className="flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center"
        >
          <div className="space-y-2 max-w-xl">
            <Badge tone="mint">
              <PlaneTakeoff className="h-3.5 w-3.5" />
              Free 30-Minute Session
            </Badge>
            <h2 className="font-display text-2xl font-bold text-navy">
              Ready to plan your study abroad intake?
            </h2>
            <p className="text-sm text-navy-muted">
              Speak 1-on-1 with a BloomIQ Global counsellor to shortlist universities and plan your
              timeline.
            </p>
          </div>
          <Link to="/book-consultation">
            <Button variant="primary" size="lg">
              Book Free Consultation
            </Button>
          </Link>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          {(() => {
            let igSection = {
              heading: 'Instagram Community',
              handle: '@bloomiqglobal',
              description:
                'Follow intake reminders, visa tips, and campus updates from BloomIQ Global.'
            };
            try {
              if (settings['cms.instagram_section']) {
                igSection = { ...igSection, ...JSON.parse(settings['cms.instagram_section']) };
              }
            } catch {
              // ignore malformed JSON
            }
            const waDigits = String(settings['social.whatsapp_number'] || '').replace(
              /[^0-9]/g,
              ''
            );
            const waUrl = waDigits ? `https://wa.me/${waDigits}` : null;

            return (
              <>
                <Card tone="peach" className="space-y-3">
                  <div className="flex items-center gap-2 text-purple-accent">
                    <Instagram className="h-5 w-5" />
                    <h3 className="font-display text-base font-bold text-navy">
                      {igSection.heading}
                    </h3>
                  </div>
                  <p className="text-sm text-navy-muted">{igSection.description}</p>
                  <a
                    href={settings['social.instagram_url'] || 'https://instagram.com/bloomiqglobal'}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-sm font-semibold text-purple-accent hover:underline"
                  >
                    Follow {igSection.handle} &rarr;
                  </a>
                </Card>

                <Card tone="mint" className="space-y-3">
                  <div className="flex items-center gap-2 text-purple-accent">
                    <MessageCircle className="h-5 w-5" />
                    <h3 className="font-display text-base font-bold text-navy">WhatsApp Desk</h3>
                  </div>
                  <p className="text-sm text-navy-muted">
                    Have a quick question about eligibility or intakes? Connect with our India
                    counselling desk.
                  </p>
                  {waUrl ? (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block text-sm font-semibold text-purple-accent hover:underline"
                    >
                      Chat on WhatsApp &rarr;
                    </a>
                  ) : (
                    <Link
                      to="/contact"
                      className="inline-block text-sm font-semibold text-purple-accent hover:underline"
                    >
                      Message Counselling Desk &rarr;
                    </Link>
                  )}
                </Card>
              </>
            );
          })()}

          <Card tone="white" className="space-y-3">
            <div className="flex items-center gap-2 text-purple-accent">
              <Sparkles className="h-5 w-5" />
              <h3 className="font-display text-base font-bold text-navy">Newsletter</h3>
            </div>
            <form
              onSubmit={handleSubmit((vals) => newsletterMutation.mutate(vals))}
              className="space-y-2.5"
            >
              <Input
                type="email"
                placeholder="you@example.com"
                aria-label="Newsletter email"
                {...register('email')}
              />
              {errors.email && <p className="text-xs text-red-700">{errors.email.message}</p>}
              <Button
                type="submit"
                variant="secondary"
                size="sm"
                disabled={newsletterMutation.isPending}
                className="w-full"
              >
                <CheckCircle2 className="h-4 w-4" />
                {newsletterMutation.isPending ? 'Subscribing...' : 'Subscribe to Updates'}
              </Button>
            </form>
          </Card>
        </div>
      </section>
    </>
  );
}
