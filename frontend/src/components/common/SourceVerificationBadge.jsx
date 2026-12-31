import { ShieldCheck } from 'lucide-react';

export function SourceVerificationBadge({ source, lastVerifiedAt }) {
  if (!source && !lastVerifiedAt) return null;

  const formattedDate = lastVerifiedAt
    ? new Date(lastVerifiedAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    : null;

  return (
    <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-mint-border bg-mint-soft/60 px-3 py-1.5 text-xs text-navy">
      <ShieldCheck className="h-4 w-4 text-purple-accent shrink-0" />
      {source && (
        <span>
          Source: <strong>{source}</strong>
        </span>
      )}
      {formattedDate && <span className="text-navy-muted">· Verified {formattedDate}</span>}
    </div>
  );
}
