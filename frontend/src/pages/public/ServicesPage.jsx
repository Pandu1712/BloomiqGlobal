import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { ServiceCard } from '../../components/cards/ServiceCard';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { publicApi } from '../../services/publicApi';

export function ServicesPage() {
  const navigate = useNavigate();
  const {
    data: services = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['public-services'],
    queryFn: publicApi.getServices
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Services' }]} />
      <div>
        <h1 className="font-display text-3xl font-bold text-navy">Consultancy Services</h1>
        <p className="mt-1.5 text-sm text-navy-muted">
          Free discovery consultations, paid counselling sessions, and admissions packages.
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : services.length > 0 ? (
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
          title="No services published yet"
          description="Book a free 30-minute consultation while our service packages are being updated."
          actionLabel="Book Free Consultation"
          onAction={() => navigate('/book-consultation')}
        />
      )}
    </div>
  );
}
