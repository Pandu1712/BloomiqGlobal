import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SeoHead } from '../../components/common/SeoHead';
import { SourceVerificationBadge } from '../../components/common/SourceVerificationBadge';
import { FavouriteButton } from '../../components/common/FavouriteButton';
import { StudyEnquiryModal } from '../../components/common/StudyEnquiryModal';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { publicApi } from '../../services/publicApi';

export function CourseDetailPage() {
  const { slug } = useParams();
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const {
    data: course,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['public-course', slug],
    queryFn: () => publicApi.getCourseBySlug(slug)
  });

  if (isLoading)
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <CardSkeleton />
      </div>
    );
  if (error || !course) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <ErrorState title="Course not found" message={error?.message} onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <SeoHead
        title={`${course.title} at ${course.university_name} — BloomIQ Global`}
        description={`Explore ${course.title} (${course.degree_level}) duration, tuition fees, and entry requirements.`}
        canonicalPath={`/courses/${course.slug}`}
      />
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Courses', to: '/courses' },
          { label: course.title }
        ]}
      />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Badge tone="blue">{course.degree_level}</Badge>
            <Badge tone="lavender">{course.discipline}</Badge>
            <Badge tone="mint">{course.duration_months} months</Badge>
          </div>
          <h1 className="font-display text-3xl font-bold text-navy">{course.title}</h1>
          <p className="text-sm font-medium text-navy-muted">
            <Link
              to={`/universities/${course.university_slug}`}
              className="text-purple-accent hover:underline"
            >
              {course.university_name}
            </Link>{' '}
            &middot; {course.country_name}
          </p>
          <SourceVerificationBadge
            source={course.information_source}
            lastVerifiedAt={course.last_verified_at}
          />
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <FavouriteButton entityType="course" entityId={course.id} />
          <Button variant="primary" size="sm" onClick={() => setEnquiryOpen(true)}>
            Submit Enquiry
          </Button>
        </div>
      </div>

      <Card tone="lavender" className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-navy-muted">
            Tuition Fee ({course.tuition_fee_period?.replace('_', ' ')})
          </p>
          <p className="font-display text-2xl font-bold text-navy">
            {course.tuition_fee_currency} {course.tuition_fee_amount}
          </p>
        </div>
        <Link to="/book-consultation">
          <Button variant="secondary">Check Eligibility with Counsellor</Button>
        </Link>
      </Card>

      <div className="grid gap-5 md:grid-cols-3">
        <Card tone="white" className="space-y-1.5">
          <h2 className="font-display text-base font-bold text-navy">Academic Requirements</h2>
          <p className="text-sm text-navy-muted">
            {course.academic_requirements || 'Verify with counsellor'}
          </p>
        </Card>
        <Card tone="white" className="space-y-1.5">
          <h2 className="font-display text-base font-bold text-navy">English Requirements</h2>
          <p className="text-sm text-navy-muted">
            {course.english_requirements || 'IELTS / TOEFL / PTE as per university'}
          </p>
        </Card>
        <Card tone="white" className="space-y-1.5">
          <h2 className="font-display text-base font-bold text-navy">Other Requirements</h2>
          <p className="text-sm text-navy-muted">
            {course.other_requirements || 'SOP, LORs, and CV'}
          </p>
        </Card>
      </div>

      {course.requirements?.length > 0 && (
        <Card tone="white" className="space-y-3">
          <h2 className="font-display text-lg font-bold text-navy">Detailed Entry Requirements</h2>
          <div className="divide-y divide-navy/8">
            {course.requirements.map((req) => (
              <div key={req.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-medium text-navy">{req.title}</p>
                  {req.details && <p className="text-xs text-navy-muted">{req.details}</p>}
                </div>
                {req.minimum_score && <Badge tone="blue">{req.minimum_score}</Badge>}
              </div>
            ))}
          </div>
        </Card>
      )}

      {course.intakes?.length > 0 && (
        <Card tone="mint" className="space-y-3">
          <h2 className="font-display text-lg font-bold text-navy">Available Intakes</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {course.intakes.map((intake) => (
              <div
                key={intake.id}
                className="rounded-xl bg-white p-3.5 border border-mint-border text-sm"
              >
                <p className="font-display font-bold text-navy">
                  {intake.term_name} {intake.intake_year}
                </p>
                <p className="text-xs text-navy-muted">Status: {intake.status}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <StudyEnquiryModal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        defaultCountry={course.country_name}
        contextLabel={`${course.title} at ${course.university_name}`}
      />
    </div>
  );
}
