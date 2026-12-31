import { CheckCircle2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export function ServiceCard({ service, onAction }) {
  if (!service) return null;

  const isFree = Number(service.price_amount) === 0;

  return (
    <Card tone={isFree ? 'mint' : 'white'} className="flex flex-col justify-between gap-5">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Badge tone={isFree ? 'mint' : 'lavender'}>
            {isFree ? 'Free Consultation' : service.service_type?.replace('_', ' ') || 'Service'}
          </Badge>
          {service.duration_minutes && (
            <span className="text-xs font-medium text-navy-muted">
              {service.duration_minutes} mins
            </span>
          )}
        </div>

        <h3 className="font-display text-lg font-bold text-navy">{service.title}</h3>
        {service.short_description && (
          <p className="text-sm leading-relaxed text-navy-muted">{service.short_description}</p>
        )}

        {Array.isArray(service.deliverables) && service.deliverables.length > 0 && (
          <ul className="space-y-1.5 pt-1">
            {service.deliverables.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs text-navy-muted">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-purple-accent" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-navy/8 pt-4">
        <span className="font-display text-lg font-bold text-navy">
          {isFree ? 'Free' : `${service.currency_code || 'INR'} ${service.price_amount}`}
        </span>
        {onAction && (
          <Button variant={isFree ? 'mint' : 'primary'} size="sm" onClick={() => onAction(service)}>
            {isFree ? 'Book Free Slot' : 'Select Service'}
          </Button>
        )}
      </div>
    </Card>
  );
}
