import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { EmptyState } from '../components/ui/EmptyState';

export function PlaceholderPage({ title, description, breadcrumbs = [] }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
      <div>
        <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-navy-muted">{description}</p>}
      </div>
      <EmptyState
        title={`${title} module ready`}
        description="This view is wired to the BloomIQ Global layout and design system and will connect to live MySQL endpoints in upcoming phases."
      />
    </div>
  );
}
