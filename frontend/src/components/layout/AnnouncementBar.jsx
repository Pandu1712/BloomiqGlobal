import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export function AnnouncementBar({ banner }) {
  const title =
    banner?.title ||
    'Applications open for upcoming international intakes — Book your free 1-on-1 counselling session.';
  const ctaLabel = banner?.cta_label || 'Book Free Call';
  const ctaUrl = banner?.cta_url || '/book-consultation';

  return (
    <div className="bg-navy text-warm-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2 px-4 py-2 text-xs sm:px-6">
        <Sparkles className="h-3.5 w-3.5 text-lavender-border shrink-0" />
        <span className="text-center font-medium">{title}</span>
        <Link
          to={ctaUrl}
          className="font-semibold text-lavender-soft underline underline-offset-2 hover:text-white"
        >
          {ctaLabel} &rarr;
        </Link>
      </div>
    </div>
  );
}
