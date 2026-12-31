import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { publicApi } from '../../services/publicApi';

export function ServiceDetailPage() {
  const { slug } = useParams();
  const {
    data: service,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['public-service', slug],
    queryFn: () => publicApi.getServiceBySlug(slug)
  });

  if (isLoading)
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <CardSkeleton />
      </div>
    );
  if (error || !service) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <ErrorState title="Service not found" message={error?.message} onRetry={refetch} />
      </div>
    );
  }

  const effectivePrice =
    service.discount_price !== null && service.discount_price !== undefined
      ? Number(service.discount_price)
      : Number(service.price_amount);
  const isFree = effectivePrice === 0;
  const requiredDocs = Array.isArray(service.required_documents) ? service.required_documents : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Services', to: '/services' },
          { label: service.title }
        ]}
      />
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Badge tone={isFree ? 'mint' : 'lavender'}>{service.category_name}</Badge>
          <Badge tone="blue">{service.delivery_method || 'online'}</Badge>
          {service.duration_minutes && (
            <Badge tone="lavender">{service.duration_minutes} mins</Badge>
          )}
        </div>
        <h1 className="font-display text-3xl font-bold text-navy">{service.title}</h1>
        {service.short_description && (
          <p className="text-base text-navy-muted">{service.short_description}</p>
        )}
      </div>

      <Card tone="white" className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-navy-muted">Service Fee</p>
          <div className="flex items-baseline gap-2.5">
            <p className="font-display text-2xl font-bold text-navy">
              {isFree ? 'Free' : `${service.currency_code} ${effectivePrice.toFixed(2)}`}
            </p>
            {service.discount_price !== null && Number(service.price_amount) > effectivePrice && (
              <span className="text-sm text-navy-muted line-through">
                {service.currency_code} {service.price_amount}
              </span>
            )}
          </div>
        </div>
        {service.is_bookable ? (
          <Link to={`/book-consultation?service=${service.id}`}>
            <Button variant="primary">
              {isFree ? 'Book Free Consultation' : 'Book This Service'}
            </Button>
          </Link>
        ) : (
          <Badge tone="peach">Currently Unavailable for Online Booking</Badge>
        )}
      </Card>

      {service.full_description && (
        <Card tone="lavender" className="space-y-2">
          <h2 className="font-display text-lg font-bold text-navy">Overview</h2>
          <p className="text-sm leading-relaxed text-navy whitespace-pre-line">
            {service.full_description}
          </p>
        </Card>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {service.eligibility && (
          <Card tone="white" className="space-y-2">
            <h2 className="font-display text-base font-bold text-navy">Eligibility</h2>
            <p className="text-sm text-navy-muted">{service.eligibility}</p>
          </Card>
        )}
        {requiredDocs.length > 0 && (
          <Card tone="mint" className="space-y-2">
            <h2 className="font-display text-base font-bold text-navy">Required Documents</h2>
            <ul className="list-disc pl-5 text-sm text-navy-muted space-y-1">
              {requiredDocs.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
