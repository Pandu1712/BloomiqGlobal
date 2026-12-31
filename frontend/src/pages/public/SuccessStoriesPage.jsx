import { useQuery } from '@tanstack/react-query';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { TestimonialCard } from '../../components/cards/TestimonialCard';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { publicApi } from '../../services/publicApi';

export function SuccessStoriesPage() {
  const { data: testimonials = [], isLoading } = useQuery({
    queryKey: ['public-testimonials'],
    queryFn: publicApi.getTestimonials
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Success Stories' }]} />
      <div>
        <h1 className="font-display text-3xl font-bold text-navy">Student Success Stories</h1>
        <p className="mt-1.5 text-sm text-navy-muted">
          Verified admit stories from students across India.
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : testimonials.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <TestimonialCard key={t.id} testimonial={t} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No success stories published yet"
          description="Verified student testimonials will appear here."
        />
      )}
    </div>
  );
}
