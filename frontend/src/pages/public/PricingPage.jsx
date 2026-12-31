import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { ServiceCard } from '../../components/cards/ServiceCard';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { publicApi } from '../../services/publicApi';

export function PricingPage() {
  const navigate = useNavigate();
  const { data: services = [], isLoading } = useQuery({
    queryKey: ['public-services'],
    queryFn: publicApi.getServices
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Pricing' }]} />
      <div>
        <h1 className="font-display text-3xl font-bold text-navy">Transparent Pricing</h1>
        <p className="mt-1.5 text-sm text-navy-muted">
          All service fees are fetched directly from our verified MySQL catalogue.
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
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
          title="Pricing plans"
          description="Start with a free discovery consultation while service packages are configured."
          actionLabel="Book Free Consultation"
          onAction={() => navigate('/book-consultation')}
        />
      )}
    </div>
  );
}
