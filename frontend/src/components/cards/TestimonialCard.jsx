import { Quote, Star } from 'lucide-react';
import { Card } from '../ui/Card';

export function TestimonialCard({ testimonial }) {
  if (!testimonial) return null;

  return (
    <Card tone="peach" className="flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Quote className="h-5 w-5 text-purple-accent" />
          <div
            className="flex items-center gap-0.5 text-purple-accent"
            aria-label={`Rated ${testimonial.rating || 5} out of 5`}
          >
            {Array.from({ length: testimonial.rating || 5 }).map((_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-current" />
            ))}
          </div>
        </div>
        <p className="text-sm leading-relaxed text-navy">&ldquo;{testimonial.quote}&rdquo;</p>
      </div>

      <div className="border-t border-peach-border pt-3">
        <p className="font-display text-sm font-bold text-navy">{testimonial.student_name}</p>
        <p className="text-xs text-navy-muted">
          {[testimonial.university_name, testimonial.destination_country]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </div>
    </Card>
  );
}
