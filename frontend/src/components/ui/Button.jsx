/**
 * Reusable pastel-styled button component.
 */
export function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-purple-accent/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const variants = {
    primary: 'bg-purple-accent text-white hover:bg-purple-accent-hover shadow-xs',
    secondary:
      'bg-lavender-soft text-navy hover:bg-lavender-border/60 border border-lavender-border',
    outline: 'bg-white text-navy border border-navy/15 hover:bg-cream-soft',
    mint: 'bg-mint-soft text-navy hover:bg-mint-border/60 border border-mint-border'
  };

  const sizes = {
    sm: 'px-3.5 py-2 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  return (
    <button
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
