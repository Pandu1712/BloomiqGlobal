import { Building2, MapPin } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';

export function UniversityCard({ university, onSelect }) {
  if (!university) return null;

  return (
    <Card
      tone="white"
      className="flex flex-col justify-between gap-4 hover:border-lavender-border transition-colors"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-lavender-soft border border-lavender-border text-purple-accent">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {university.is_partner && <Badge tone="mint">Partner</Badge>}
            {university.qs_ranking && <Badge tone="blue">QS #{university.qs_ranking}</Badge>}
          </div>
        </div>

        <div>
          <h3 className="font-display text-base font-bold text-navy">{university.name}</h3>
          {(university.city || university.country_name) && (
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-navy-muted">
              <MapPin className="h-3.5 w-3.5" />
              {[university.city, university.country_name].filter(Boolean).join(', ')}
            </p>
          )}
        </div>

        {university.overview && (
          <p className="text-sm leading-relaxed text-navy-muted line-clamp-2">
            {university.overview}
          </p>
        )}
      </div>

      {onSelect && (
        <button
          type="button"
          onClick={() => onSelect(university)}
          className="text-left text-sm font-semibold text-purple-accent hover:text-purple-accent-hover cursor-pointer"
        >
          View University &rarr;
        </button>
      )}
    </Card>
  );
}
