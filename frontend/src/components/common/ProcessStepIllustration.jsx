const STEP_IMAGES = {
  '01': {
    src: '/step-1-pedestal.png?v=3',
    alt: 'Discovery and profile review laptop with graduation cap, books, and plant'
  },
  '02': {
    src: '/step-2-pedestal.png?v=3',
    alt: 'University campus, stacked books, and graduation cap'
  },
  '03': {
    src: '/step-3-pedestal.png?v=3',
    alt: 'Application checklist clipboard, pen, and SOP folder'
  },
  '04': {
    src: '/step-4-pedestal.png?v=3',
    alt: 'Passport, boarding pass, and purple travel suitcase'
  }
};

export function ProcessStepIllustration({ step }) {
  const item = STEP_IMAGES[step];
  if (!item) return null;

  return (
    <div className="relative z-0 flex h-36 sm:h-40 items-end justify-center px-2">
      <img
        src={item.src}
        alt={item.alt}
        className="max-h-36 sm:max-h-40 w-auto object-contain drop-shadow-[0_12px_20px_rgba(91,33,182,0.18)]"
        loading="lazy"
      />
    </div>
  );
}
