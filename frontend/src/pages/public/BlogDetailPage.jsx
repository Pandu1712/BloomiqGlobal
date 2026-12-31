import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SeoHead } from '../../components/common/SeoHead';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { publicApi } from '../../services/publicApi';

export function BlogDetailPage() {
  const { slug } = useParams();
  const {
    data: post,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['public-blog', slug],
    queryFn: () => publicApi.getBlogBySlug(slug)
  });

  if (isLoading)
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <CardSkeleton />
      </div>
    );
  if (error || !post) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <ErrorState title="Article not found" message={error?.message} onRetry={refetch} />
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <Breadcrumbs
        items={[{ label: 'Home', to: '/' }, { label: 'Blog', to: '/blog' }, { label: post.title }]}
      />
      <div className="space-y-3">
        {post.category && <Badge tone="lavender">{post.category}</Badge>}
        <h1 className="font-display text-3xl font-bold text-navy">{post.title}</h1>
      </div>
      <Card tone="white">
        <div className="prose max-w-none text-sm leading-relaxed text-navy-muted whitespace-pre-line">
          {post.content}
        </div>
      </Card>
    </article>
  );
}
