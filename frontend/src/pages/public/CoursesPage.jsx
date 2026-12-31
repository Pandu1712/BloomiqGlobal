import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Pagination } from '../../components/common/Pagination';
import { CourseCard } from '../../components/cards/CourseCard';
import { Input, Select } from '../../components/forms/FormControls';
import { Button } from '../../components/ui/Button';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { publicApi } from '../../services/publicApi';

export function CoursesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [maxTuition, setMaxTuition] = useState(searchParams.get('maxTuition') || '');
  const [intake, setIntake] = useState(searchParams.get('intake') || '');
  const level = searchParams.get('level') || '';
  const country = searchParams.get('country') || '';
  const page = Number(searchParams.get('page') || 1);

  const { data: countries = [] } = useQuery({
    queryKey: ['public-countries-list'],
    queryFn: () => publicApi.getCountries()
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['public-courses', searchParams.toString()],
    queryFn: () =>
      publicApi.getCourses({
        q: searchParams.get('q') || undefined,
        level: level || undefined,
        country: country || undefined,
        maxTuition: searchParams.get('maxTuition') || undefined,
        intake: searchParams.get('intake') || undefined,
        page,
        limit: 12
      })
  });

  const courses = data?.data || [];
  const meta = data?.meta || { page: 1, totalPages: 1 };

  const applyFilters = (overrides = {}) => {
    const next = {
      q: overrides.q !== undefined ? overrides.q : q,
      level: overrides.level !== undefined ? overrides.level : level,
      country: overrides.country !== undefined ? overrides.country : country,
      maxTuition: overrides.maxTuition !== undefined ? overrides.maxTuition : maxTuition,
      intake: overrides.intake !== undefined ? overrides.intake : intake,
      page: overrides.page || 1
    };
    const clean = {};
    if (next.q?.trim()) clean.q = next.q.trim();
    if (next.level) clean.level = next.level;
    if (next.country) clean.country = next.country;
    if (next.maxTuition) clean.maxTuition = next.maxTuition;
    if (next.intake?.trim()) clean.intake = next.intake.trim();
    if (next.page > 1) clean.page = String(next.page);
    setSearchParams(clean);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Courses' }]} />
      <div>
        <h1 className="font-display text-3xl font-bold text-navy">International Courses</h1>
        <p className="mt-1.5 text-sm text-navy-muted">
          Filter by country, degree type, tuition budget, and intake.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters({ page: 1 });
        }}
        className="grid gap-3 rounded-2xl border border-navy/8 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6"
      >
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Course or subject..."
        />
        <Select
          value={country}
          onChange={(e) => applyFilters({ country: e.target.value, page: 1 })}
          aria-label="Filter by country"
        >
          <option value="">All Countries</option>
          {countries.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select
          value={level}
          onChange={(e) => applyFilters({ level: e.target.value, page: 1 })}
          aria-label="Filter by degree type"
        >
          <option value="">All Degrees</option>
          <option value="bachelors">Bachelors</option>
          <option value="masters">Masters</option>
          <option value="mba">MBA</option>
          <option value="phd">PhD</option>
          <option value="diploma">Diploma</option>
        </Select>
        <Input
          type="number"
          value={maxTuition}
          onChange={(e) => setMaxTuition(e.target.value)}
          placeholder="Max tuition"
          aria-label="Maximum tuition"
        />
        <Input
          value={intake}
          onChange={(e) => setIntake(e.target.value)}
          placeholder="Intake (e.g. Fall)"
        />
        <Button type="submit" variant="primary" size="sm">
          Apply Filters
        </Button>
      </form>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : courses.length > 0 ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((co) => (
              <CourseCard
                key={co.id}
                course={co}
                onSelect={(item) => navigate(`/courses/${item.slug}`)}
              />
            ))}
          </div>
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            onPageChange={(p) => applyFilters({ page: p })}
          />
        </>
      ) : (
        <EmptyState
          title="No courses found"
          description="Courses added to the MySQL catalogue will appear here."
        />
      )}
    </div>
  );
}
