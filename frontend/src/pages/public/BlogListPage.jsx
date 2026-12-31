import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Pagination } from '../../components/common/Pagination';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { publicApi } from '../../services/publicApi';

export function BlogListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page') || 1);

  const { data, isLoading } = useQuery({
    queryKey: ['public-blogs', page],
    queryFn: () => publicApi.getBlogs({ page, limit: 9 })
  });

  const posts = data?.data || [];
  const meta = data?.meta || { page: 1, totalPages: 1 };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Blog' }]} />
      <div>
        <h1 className="font-display text-3xl font-bold text-navy">Study Abroad Blog</h1>
        <p className="mt-1.5 text-sm text-navy-muted">
          Guides on admissions, SOPs, scholarships, and student visas.
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : posts.length > 0 ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Card key={post.id} tone="white" className="flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  {post.category && <Badge tone="lavender">{post.category}</Badge>}
                  <h2 className="font-display text-lg font-bold text-navy">{post.title}</h2>
                  {post.excerpt && (
                    <p className="text-sm text-navy-muted line-clamp-3">{post.excerpt}</p>
                  )}
                </div>
                <Link
                  to={`/blog/${post.slug}`}
                  className="text-sm font-semibold text-purple-accent hover:underline"
                >
                  Read article &rarr;
                </Link>
              </Card>
            ))}
          </div>
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            onPageChange={(p) => setSearchParams({ page: String(p) })}
          />
        </>
      ) : (
        <EmptyState
          title="No blog articles published yet"
          description="Articles published by our content team will appear here."
        />
      )}
    </div>
  );
}
