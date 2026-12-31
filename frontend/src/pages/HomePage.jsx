import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Search,
  Award,
  CheckCircle2,
  Compass,
  FileCheck2,
  GraduationCap,
  HeartHandshake,
  Instagram,
  MessageCircle,
  PlaneTakeoff,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { HeroSection } from '../components/common/HeroSection';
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
    desc: 'Share your academic background, test scores, and budget with our counsellors.'
  },
  {
    step: '02',
    title: 'Shortlisting & Strategy',
    desc: 'Receive a curated shortlist of countries, universities, and intakes.'
  },
  {
    step: '03',
    title: 'Applications & Documents',
    desc: 'Submit polished SOPs, LORs, and verified transcripts through your portal.'
  },
  {
    step: '04',
    title: 'Offers, Visa & Departure',
    desc: 'Navigate offer letters, scholarships, student visas, and pre-departure prep.'
  }
];

const WHY_BLOOMIQ = [
  {
    title: 'Transparent Guidance',
    desc: 'Verified university & fee data directly from official sources.',
    icon: ShieldCheck,
    tone: 'lavender'
  },
  {
    title: 'Personalized Matching',
    desc: 'Course shortlists aligned to your career goals and budget.',
    icon: Compass,
    tone: 'blue'
  },
  {
    title: 'End-to-End Portal',
    desc: 'Track every application status, document review, and payment in one place.',
    icon: FileCheck2,
    tone: 'mint'
  },
  {
    title: 'India-Wide Support',
    desc: 'Dedicated counsellors supporting students across every Indian city.',
    icon: HeartHandshake,
    tone: 'peach'
  }
];

const newsletterSchema = z.object({
  email: z.string().trim().email('Enter a valid email address')
});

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
      <HeroSection
        badgeText="International Education Consultancy · India"
        title={heroBanner?.title || 'Your global degree, planned with clarity and care.'}
        subtitle={
          heroBanner?.subtitle ||
          'BloomIQ Global guides students across India through country discovery, university shortlisting, applications, scholarships, and visa readiness.'
        }
        primaryAction={{
          label: heroBanner?.cta_label || 'Explore Destinations',
          onClick: () => navigate(heroBanner?.cta_url || '/countries')
        }}
        secondaryAction={{
          label: 'Book Free Consultation',
          onClick: () => navigate('/book-consultation')
        }}
        aside={
          <Card tone="lavender" className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-accent">
                Study Abroad Search
              </span>
              <Badge tone="mint">Live Catalogue</Badge>
            </div>
            <form onSubmit={handleSearch} className="space-y-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSearchTarget('courses')}
                  className={`flex-1 rounded-xl py-2 text-xs font-semibold cursor-pointer ${
                    searchTarget === 'courses'
                      ? 'bg-purple-accent text-white'
                      : 'bg-white text-navy-muted border border-navy/10'
                  }`}
                >
                  Courses
                </button>
                <button
                  type="button"
                  onClick={() => setSearchTarget('universities')}
                  className={`flex-1 rounded-xl py-2 text-xs font-semibold cursor-pointer ${
                    searchTarget === 'universities'
                      ? 'bg-purple-accent text-white'
                      : 'bg-white text-navy-muted border border-navy/10'
                  }`}
                >
                  Universities
                </button>
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-navy-muted" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${searchTarget}...`}
                  className="pl-10"
                  aria-label="Search study abroad catalogue"
                />
              </div>
              <Button type="submit" variant="primary" className="w-full">
                Search Catalogue
              </Button>
            </form>
          </Card>
        }
      />

      {/* Popular Destinations */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy">Popular Destinations</h2>
            <p className="mt-1 text-sm text-navy-muted">
              Featured countries configured in the BloomIQ Global catalogue.
            </p>
          </div>
          <Link
            to="/countries"
            className="text-sm font-semibold text-purple-accent hover:underline"
          >
            View all countries &rarr;
          </Link>
        </div>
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

      {/* Featured Universities */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy">Featured Universities</h2>
            <p className="mt-1 text-sm text-navy-muted">
              Verified partner and global institutions.
            </p>
          </div>
          <Link
            to="/universities"
            className="text-sm font-semibold text-purple-accent hover:underline"
          >
            All universities &rarr;
          </Link>
        </div>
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

      {/* Popular Courses */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy">Popular Courses</h2>
            <p className="mt-1 text-sm text-navy-muted">
              Explore undergraduate, postgraduate, and MBA programs.
            </p>
          </div>
          <Link to="/courses" className="text-sm font-semibold text-purple-accent hover:underline">
            Browse all courses &rarr;
          </Link>
        </div>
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

      {/* Our Services */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy">Our Consultancy Services</h2>
            <p className="mt-1 text-sm text-navy-muted">
              Free discovery calls and structured admissions packages.
            </p>
          </div>
          <Link to="/services" className="text-sm font-semibold text-purple-accent hover:underline">
            View all services &rarr;
          </Link>
        </div>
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

      {/* How the Process Works */}
      <section className="bg-cream-soft/60 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 max-w-2xl">
            <Badge tone="blue">4-Step Journey</Badge>
            <h2 className="mt-3 font-display text-2xl font-bold text-navy sm:text-3xl">
              How the process works
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item) => (
              <Card key={item.step} tone="white" className="space-y-2.5">
                <span className="inline-block rounded-lg bg-lavender-soft px-2.5 py-1 font-display text-xs font-bold text-purple-accent">
                  Step {item.step}
                </span>
                <h3 className="font-display text-base font-bold text-navy">{item.title}</h3>
                <p className="text-sm text-navy-muted">{item.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose BloomIQ */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
            Why choose BloomIQ Global
          </h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_BLOOMIQ.map(({ title, desc, icon: Icon, tone }) => (
            <Card key={title} tone={tone} className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-navy/8 text-purple-accent">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-base font-bold text-navy">{title}</h3>
              <p className="text-sm text-navy-muted">{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Scholarships Information */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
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
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy">Student Success Stories</h2>
            <p className="mt-1 text-sm text-navy-muted">
              Real journeys from students across India.
            </p>
          </div>
          <Link
            to="/success-stories"
            className="text-sm font-semibold text-purple-accent hover:underline"
          >
            All stories &rarr;
          </Link>
        </div>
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

      {/* Free Consultation CTA + Instagram & WhatsApp + Newsletter */}
      <section className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 space-y-8">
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
