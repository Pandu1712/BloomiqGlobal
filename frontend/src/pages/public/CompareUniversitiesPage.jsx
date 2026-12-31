import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { publicApi } from '../../services/publicApi';

export function CompareUniversitiesPage() {
  const [searchParams] = useSearchParams();
  const slugs = (searchParams.get('slugs') || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const { data: universities = [], isLoading } = useQuery({
    queryKey: ['compare-universities', slugs.join(',')],
    queryFn: () => publicApi.compareUniversities(slugs),
    enabled: slugs.length > 0
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Universities', to: '/universities' },
          { label: 'Compare Universities' }
        ]}
      />
      <div>
        <h1 className="font-display text-3xl font-bold text-navy">Compare Universities</h1>
        <p className="mt-1.5 text-sm text-navy-muted">
          Side-by-side comparison of verified university attributes.
        </p>
      </div>

      {slugs.length === 0 ? (
        <EmptyState
          title="No universities selected"
          description="Select up to 4 universities on the Universities page to compare them side by side."
        />
      ) : isLoading ? (
        <CardSkeleton />
      ) : universities.length === 0 ? (
        <EmptyState
          title="Comparison unavailable"
          description="Selected universities could not be found."
        />
      ) : (
        <Card tone="white" className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-navy/10 bg-lavender-soft/40">
              <tr>
                <th className="p-4 font-display font-bold text-navy">Attribute</th>
                {universities.map((u) => (
                  <th key={u.id} className="p-4 font-display font-bold text-navy">
                    <Link
                      to={`/universities/${u.slug}`}
                      className="text-purple-accent hover:underline"
                    >
                      {u.name}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/8">
              <tr>
                <td className="p-4 font-medium text-navy">Country &amp; City</td>
                {universities.map((u) => (
                  <td key={u.id} className="p-4 text-navy-muted">
                    {[u.city, u.country_name].filter(Boolean).join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-navy">Verified Ranking</td>
                {universities.map((u) => (
                  <td key={u.id} className="p-4 text-navy-muted">
                    {u.qs_ranking
                      ? `QS #${u.qs_ranking}${u.ranking_year ? ` (${u.ranking_year})` : ''}`
                      : 'Not listed'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-navy">Tuition Summary</td>
                {universities.map((u) => (
                  <td key={u.id} className="p-4 text-navy-muted">
                    {u.tuition_summary || 'See course pages'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-navy">Scholarships</td>
                {universities.map((u) => (
                  <td key={u.id} className="p-4 text-navy-muted">
                    {u.scholarship_summary || 'Not listed'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-navy">Deadlines</td>
                {universities.map((u) => (
                  <td key={u.id} className="p-4 text-navy-muted">
                    {u.application_deadlines || 'Check intakes'}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
