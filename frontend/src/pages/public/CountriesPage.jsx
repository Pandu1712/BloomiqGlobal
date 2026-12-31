import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { CountryCard } from '../../components/cards/CountryCard';
import { Input, Select } from '../../components/forms/FormControls';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { publicApi } from '../../services/publicApi';

export function CountriesPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [region, setRegion] = useState('');

  const {
    data: countries = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['public-countries', q, region],
    queryFn: () =>
      publicApi.getCountries({
        q: q.trim() || undefined,
        region: region || undefined
      })
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Countries' }]} />
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy">Study Abroad Countries</h1>
          <p className="mt-1.5 text-sm text-navy-muted">
            Explore international study destinations, education systems, living expenses, and visa
            overviews.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter countries..."
            className="w-48"
            aria-label="Filter countries"
          />
          <Select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="w-40"
            aria-label="Filter by region"
          >
            <option value="">All Regions</option>
            <option value="Europe">Europe</option>
            <option value="North America">North America</option>
            <option value="Oceania">Oceania</option>
            <option value="Asia">Asia</option>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : countries.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {countries.map((c) => (
            <CountryCard
              key={c.id}
              country={c}
              onSelect={(item) => navigate(`/countries/${item.slug}`)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No countries published yet"
          description="Destinations added by the admin team will appear here."
        />
      )}
    </div>
  );
}
