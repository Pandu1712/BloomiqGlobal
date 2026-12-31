/**
 * Soft pill badge for tags, statuses, and categories.
 */
export function Badge({ children, tone = 'lavender', className = '' }) {
  const tones = {
    lavender: 'bg-lavender-soft text-purple-accent border-lavender-border',
    blue: 'bg-pastel-blue text-navy border-pastel-blue-border',
    mint: 'bg-mint-soft text-navy border-mint-border',
    peach: 'bg-peach-soft text-navy border-peach-border'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${tones[tone] || tones.lavender} ${className}`}
    >
      {children}
    </span>
  );
}
