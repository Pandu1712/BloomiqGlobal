/**
 * Reusable rounded pastel surface card.
 */
export function Card({ children, tone = 'white', className = '' }) {
  const tones = {
    white: 'bg-white border-navy/8',
    lavender: 'bg-lavender-soft/65 border-lavender-border',
    blue: 'bg-pastel-blue/70 border-pastel-blue-border',
    mint: 'bg-mint-soft/70 border-mint-border',
    peach: 'bg-peach-soft/70 border-peach-border'
  };

  return (
    <div
      className={`rounded-2xl border p-6 shadow-[0_2px_12px_rgba(26,35,64,0.04)] ${tones[tone] || tones.white} ${className}`}
    >
      {children}
    </div>
  );
}
