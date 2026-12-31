import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export function ErrorState({
  title = 'Something went wrong',
  message = 'Unable to load data right now. Please try again.',
  onRetry
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-peach-border bg-peach-soft/45 px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-peach-border text-navy">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-display text-base font-bold text-navy">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-navy-muted">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-5">
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      )}
    </div>
  );
}
