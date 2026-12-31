import { Inbox } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'Items will appear here once added.',
  actionLabel,
  onAction
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-lavender-border bg-lavender-soft/35 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-lavender-border text-purple-accent">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-display text-base font-bold text-navy">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-navy-muted">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
