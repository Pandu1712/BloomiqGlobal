import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

const STYLES = {
  success: {
    box: 'bg-mint-soft border-mint-border text-navy',
    icon: CheckCircle2
  },
  error: {
    box: 'bg-peach-soft border-peach-border text-navy',
    icon: AlertCircle
  },
  info: {
    box: 'bg-lavender-soft border-lavender-border text-navy',
    icon: Info
  }
};

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const removeToast = useAppStore((s) => s.removeToast);

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0 pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const style = STYLES[toast.type] || STYLES.info;
          const Icon = style.icon;

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-md ${style.box}`}
            >
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-purple-accent" />
              <div className="flex-1 text-sm">
                {toast.title && (
                  <p className="font-display font-semibold text-navy">{toast.title}</p>
                )}
                {toast.message && <p className="text-navy-muted">{toast.message}</p>}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 text-navy-muted hover:bg-white/60 hover:text-navy cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
