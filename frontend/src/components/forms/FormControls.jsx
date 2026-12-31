import { forwardRef } from 'react';

export function FormField({ label, htmlFor, error, hint, required = false, children }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-medium text-navy">
          {label}
          {required && <span className="ml-1 text-purple-accent">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-navy-muted">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

const baseInputClasses =
  'w-full rounded-xl border border-navy/15 bg-white px-3.5 py-2.5 text-sm text-navy placeholder:text-navy-muted/60 focus:border-purple-accent focus:outline-none focus:ring-2 focus:ring-purple-accent/20 disabled:bg-cream-soft disabled:cursor-not-allowed transition-colors';

export const Input = forwardRef(function Input({ className = '', ...props }, ref) {
  return <input ref={ref} className={`${baseInputClasses} ${className}`} {...props} />;
});

export const Select = forwardRef(function Select({ className = '', children, ...props }, ref) {
  return (
    <select ref={ref} className={`${baseInputClasses} ${className}`} {...props}>
      {children}
    </select>
  );
});

export const Textarea = forwardRef(function Textarea({ className = '', rows = 4, ...props }, ref) {
  return (
    <textarea ref={ref} rows={rows} className={`${baseInputClasses} ${className}`} {...props} />
  );
});
