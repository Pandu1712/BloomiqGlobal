import { motion } from 'framer-motion';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export function HeroSection({
  badgeText = 'Study Abroad Consultancy · India',
  title,
  subtitle,
  primaryAction,
  secondaryAction,
  aside
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-12 pb-14 sm:px-6 sm:pt-18">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="lg:col-span-7 space-y-6"
        >
          <Badge tone="lavender">{badgeText}</Badge>
          <h1 className="font-display text-4xl font-extrabold leading-[1.12] text-navy sm:text-5xl">
            {title}
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-navy-muted sm:text-lg">
            {subtitle}
          </p>
          {(primaryAction || secondaryAction) && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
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
        </motion.div>

        {aside && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-5"
          >
            {aside}
          </motion.div>
        )}
      </div>
    </section>
  );
}
