import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Scale } from 'lucide-react';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Pagination } from '../../components/common/Pagination';
import { UniversityCard } from '../../components/cards/UniversityCard';
import { Input, Select } from '../../components/forms/FormControls';
import { Button } from '../../components/ui/Button';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { publicApi } from '../../services/publicApi';

export function UniversitiesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [compareSlugs, setCompareSlugs] = useState([]);
  const country = searchParams.get('country') || '';
  const page = Number(searchParams.get('page') || 1);

  const { data: countries = [] } = useQuery({
    queryKey: ['public-countries-list'],
    queryFn: () => publicApi.getCountries()
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['public-universities', searchParams.toString()],
    queryFn: () =>
      publicApi.getUniversities({
        q: searchParams.get('q') || undefined,
        country: country || undefined,
        page,
        limit: 12
      })
  });

  const universities = data?.data || [];
  const meta = data?.meta || { page: 1, totalPages: 1 };

  const toggleCompare = (slug) => {
    setCompareSlugs((prev) =>
      prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : prev.length < 4
          ? [...prev, slug]
          : prev
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Universities' }]} />
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy">Universities</h1>
          <p className="mt-1.5 text-sm text-navy-muted">
            Search, filter by country, and compare up to 4 universities.
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearchParams({
              ...(q.trim() ? { q: q.trim() } : {}),
              ...(country ? { country } : {}),
              page: '1'
            });
          }}
          className="flex flex-wrap gap-2.5"
        >
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search universities..."
            className="w-48"
          />
          <Select
            value={country}
            onChange={(e) =>
              setSearchParams({
                ...(q.trim() ? { q: q.trim() } : {}),
                ...(e.target.value ? { country: e.target.value } : {}),
                page: '1'
              })
            }
            className="w-44"
            aria-label="Filter by country"
          >
            <option value="">All Countries</option>
            {countries.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </Select>
        </form>
      </div>

      {compareSlugs.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lavender-border bg-lavender-soft/60 px-4 py-3">
          <span className="text-sm font-medium text-navy">
            {compareSlugs.length} {compareSlugs.length === 1 ? 'university' : 'universities'}{' '}
            selected for comparison
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setCompareSlugs([])}>
              Clear
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(`/universities/compare?slugs=${compareSlugs.join(',')}`)}
            >
              <Scale className="h-4 w-4" />
              Compare Selected
            </Button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : universities.length > 0 ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {universities.map((u) => (
              <div key={u.id} className="space-y-2">
                <UniversityCard
                  university={u}
                  onSelect={(item) => navigate(`/universities/${item.slug}`)}
                />
                <label className="inline-flex items-center gap-2 text-xs font-medium text-navy-muted cursor-pointer px-1">
                  <input
                    type="checkbox"
                    checked={compareSlugs.includes(u.slug)}
                    onChange={() => toggleCompare(u.slug)}
                    className="rounded border-navy/20 text-purple-accent"
                  />
                  Compare this university
                </label>
              </div>
            ))}
          </div>
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            onPageChange={(nextPage) =>
              setSearchParams({
                ...(q ? { q } : {}),
                ...(country ? { country } : {}),
                page: String(nextPage)
              })
            }
          />
        </>
      ) : (
        <EmptyState
          title="No universities found"
          description="Universities added via Admin CMS will appear here."
        />
      )}
    </div>
  );
}
