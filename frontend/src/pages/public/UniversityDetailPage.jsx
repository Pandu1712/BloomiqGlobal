import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SeoHead } from '../../components/common/SeoHead';
import { SourceVerificationBadge } from '../../components/common/SourceVerificationBadge';
import { FavouriteButton } from '../../components/common/FavouriteButton';
import { StudyEnquiryModal } from '../../components/common/StudyEnquiryModal';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { CourseCard } from '../../components/cards/CourseCard';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { publicApi } from '../../services/publicApi';

export function UniversityDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const {
    data: university,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['public-university', slug],
    queryFn: () => publicApi.getUniversityBySlug(slug)
  });

  if (isLoading)
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <CardSkeleton />
      </div>
    );
  if (error || !university) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <ErrorState title="University not found" message={error?.message} onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <SeoHead
        title={`${university.name} — Courses, Admissions & Fees | BloomIQ Global`}
        description={
          university.overview || `Explore courses and admission requirements at ${university.name}.`
        }
        canonicalPath={`/universities/${university.slug}`}
      />
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Universities', to: '/universities' },
          { label: university.name }
        ]}
      />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Badge tone="blue">{university.country_name}</Badge>
            {university.city && <Badge tone="lavender">{university.city}</Badge>}
            {university.is_partner && <Badge tone="mint">Partner Institution</Badge>}
            {university.qs_ranking && (
              <Badge tone="lavender">
                QS #{university.qs_ranking}
                {university.ranking_year ? ` (${university.ranking_year})` : ''}
              </Badge>
            )}
          </div>
          <h1 className="font-display text-3xl font-bold text-navy">{university.name}</h1>
          {university.overview && (
            <p className="max-w-3xl text-base text-navy-muted">{university.overview}</p>
          )}
          <SourceVerificationBadge
            source={university.information_source || university.ranking_source}
            lastVerifiedAt={university.last_verified_at}
          />
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <FavouriteButton entityType="university" entityId={university.id} />
          <Button variant="primary" size="sm" onClick={() => setEnquiryOpen(true)}>
            Submit Enquiry
          </Button>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Card tone="white" className="space-y-2">
          <h2 className="font-display text-lg font-bold text-navy">Admission Requirements</h2>
          <p className="text-sm text-navy-muted">
            {university.admission_requirements ||
              'See individual courses for specific entry criteria.'}
          </p>
        </Card>
        <Card tone="white" className="space-y-2">
          <h2 className="font-display text-lg font-bold text-navy">Tuition &amp; Scholarships</h2>
          <p className="text-sm text-navy-muted">
            {university.tuition_summary || 'Tuition varies by program.'}
          </p>
          {university.scholarship_summary && (
            <p className="text-sm text-navy-muted">{university.scholarship_summary}</p>
          )}
        </Card>
      </div>

      {university.application_deadlines && (
        <Card tone="peach">
          <p className="font-display text-sm font-bold text-navy">Application Deadlines</p>
          <p className="mt-1 text-sm text-navy-muted">{university.application_deadlines}</p>
        </Card>
      )}

      {university.campuses?.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {university.campuses.map((c) => (
            <Card key={c.id} tone="white">
              <p className="font-display text-sm font-bold text-navy">{c.name}</p>
              <p className="text-xs text-navy-muted">
                {[c.city, c.state_or_province].filter(Boolean).join(', ')}
              </p>
            </Card>
          ))}
        </div>
      )}

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-navy">Available Courses</h2>
        {university.courses?.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {university.courses.map((co) => (
              <CourseCard
                key={co.id}
                course={co}
                onSelect={(item) => navigate(`/courses/${item.slug}`)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No courses listed yet"
            description="Programs for this university will appear here once published."
          />
        )}
      </section>

      <StudyEnquiryModal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        defaultCountry={university.country_name}
        contextLabel={university.name}
      />
    </div>
  );
}
