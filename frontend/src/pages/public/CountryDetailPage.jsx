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
import { UniversityCard } from '../../components/cards/UniversityCard';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { publicApi } from '../../services/publicApi';

export function CountryDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const {
    data: country,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['public-country', slug],
    queryFn: () => publicApi.getCountryBySlug(slug)
  });

  if (isLoading)
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <CardSkeleton />
      </div>
    );
  if (error || !country) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <ErrorState
          title="Country not found"
          message={error?.message || 'Unable to load country details.'}
          onRetry={refetch}
        />
      </div>
    );
  }

  const benefits = Array.isArray(country.study_benefits) ? country.study_benefits : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Countries', to: '/countries' },
          { label: country.name }
        ]}
      />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {country.flag_emoji && <span className="text-2xl">{country.flag_emoji}</span>}
            <Badge tone="blue">{country.iso_code}</Badge>
            <Badge tone="lavender">{country.currency_code}</Badge>
            {country.languages && <Badge tone="mint">{country.languages}</Badge>}
          </div>
          <h1 className="font-display text-3xl font-bold text-navy">{country.name}</h1>
          {country.summary && (
            <p className="max-w-3xl text-base text-navy-muted">{country.summary}</p>
          )}
          <SourceVerificationBadge
            source={country.information_source}
            lastVerifiedAt={country.last_verified_at}
          />
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <FavouriteButton entityType="country" entityId={country.id} />
          <Button variant="primary" size="sm" onClick={() => setEnquiryOpen(true)}>
            Submit Enquiry
          </Button>
        </div>
      </div>

      {benefits.length > 0 && (
        <Card tone="peach" className="space-y-2">
          <h2 className="font-display text-lg font-bold text-navy">Key Study Benefits</h2>
          <ul className="grid gap-2 sm:grid-cols-2 text-sm text-navy-muted list-disc pl-5">
            {benefits.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <Card tone="white" className="space-y-2">
          <h2 className="font-display text-lg font-bold text-navy">Education System</h2>
          <p className="text-sm text-navy-muted">
            {country.education_system || 'Details updated by our academic team.'}
          </p>
        </Card>
        <Card tone="white" className="space-y-2">
          <h2 className="font-display text-lg font-bold text-navy">Admission Information</h2>
          <p className="text-sm text-navy-muted">
            {country.admission_info || 'Entry requirements vary by institution and course.'}
          </p>
        </Card>
        <Card tone="lavender" className="space-y-2">
          <h2 className="font-display text-lg font-bold text-navy">Visa Information</h2>
          <p className="text-sm text-navy-muted">
            {country.visa_overview || 'Official visa guidance is provided during counselling.'}
          </p>
        </Card>
        <Card tone="mint" className="space-y-2">
          <h2 className="font-display text-lg font-bold text-navy">
            Living Expenses &amp; Intakes
          </h2>
          <p className="text-sm text-navy-muted">
            <strong>Estimated Living:</strong>{' '}
            {country.estimated_living_expenses || 'Varies by city'}
          </p>
          <p className="text-sm text-navy-muted">
            <strong>Available Intakes:</strong>{' '}
            {country.available_intakes || 'Check specific courses'}
          </p>
          {country.work_rights_summary && (
            <p className="text-sm text-navy-muted">{country.work_rights_summary}</p>
          )}
        </Card>
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-navy">
          Universities in {country.name}
        </h2>
        {country.universities?.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {country.universities.map((u) => (
              <UniversityCard
                key={u.id}
                university={u}
                onSelect={(item) => navigate(`/universities/${item.slug}`)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No universities listed yet"
            description={`Verified universities in ${country.name} will appear here once added.`}
          />
        )}
      </section>

      <StudyEnquiryModal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        defaultCountry={country.name}
        contextLabel={`Study in ${country.name}`}
      />
    </div>
  );
}
