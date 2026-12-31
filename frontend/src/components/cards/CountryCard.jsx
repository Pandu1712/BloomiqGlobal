import { ArrowRight, Globe2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';

export function CountryCard({ country, onSelect }) {
  if (!country) return null;

  return (
    <Card
      tone="blue"
      className="flex flex-col justify-between gap-4 hover:shadow-md transition-shadow"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-pastel-blue-border text-purple-accent">
            <Globe2 className="h-5 w-5" />
          </div>
          {country.iso_code && <Badge tone="lavender">{country.iso_code}</Badge>}
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-navy">{country.name}</h3>
          {country.region && (
            <p className="text-xs font-medium text-navy-muted">{country.region}</p>
          )}
        </div>
        {country.summary && (
          <p className="text-sm leading-relaxed text-navy-muted line-clamp-3">{country.summary}</p>
        )}
      </div>

      {onSelect && (
        <button
          type="button"
          onClick={() => onSelect(country)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-accent hover:text-purple-accent-hover cursor-pointer"
        >
          Explore {country.name}
          <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </Card>
  );
}
