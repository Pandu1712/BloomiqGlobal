import { motion } from 'framer-motion';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export function HeroSection({
  badgeText = 'Study Abroad Consultancy · India',
  title,
  subtitle,
  primaryAction,
  secondaryAction,
  footerSlot,
  aside
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FAF8FF] via-warm-white to-warm-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-lavender-soft/55 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 right-0 h-80 w-80 rounded-full bg-pastel-blue/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 pt-5 pb-8 sm:px-6 sm:pt-7 sm:pb-10">
        <div className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 space-y-3.5 sm:space-y-4"
          >
            <Badge tone="lavender">{badgeText}</Badge>
            <h1 className="font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-navy sm:text-4xl lg:text-[42px]">
              {title}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-navy-muted sm:text-base">
              {subtitle}
            </p>
            {(primaryAction || secondaryAction) && (
              <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                {primaryAction && (
                  <Button variant="primary" size="lg" type="button" onClick={primaryAction.onClick}>
                    {primaryAction.label}
                  </Button>
                )}
                {secondaryAction && (
                  <Button
                    variant="secondary"
                    size="lg"
                    type="button"
                    onClick={secondaryAction.onClick}
                  >
                    {secondaryAction.label}
                  </Button>
                )}
              </div>
            )}
            {footerSlot && <div className="pt-1">{footerSlot}</div>}
          </motion.div>

          {aside && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.08 }}
              className="lg:col-span-6"
            >
              {aside}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
