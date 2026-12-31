import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Button } from '../ui/Button';
import { api } from '../../services/api';

export function CookieConsentBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const handleConsent = async (granted) => {
    setDismissed(true);
    try {
      await api.post('/api/v1/compliance/consents', {
        consent_type: 'privacy_policy',
        policy_version: '1.0',
        is_granted: granted
      });
    } catch {
      // Non-blocking consent banner
    }
  };

  return (
    <div
      role="region"
      aria-label="Privacy and cookie consent"
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-4xl rounded-2xl border border-lavender-border bg-white p-4 shadow-lg sm:flex sm:items-center sm:justify-between sm:gap-4"
    >
      <div className="flex items-start gap-3 text-xs text-navy-muted">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-purple-accent" />
        <p>
          BloomIQ Global uses essential HTTP-only cookies for secure authentication and respects
          your privacy. Review our{' '}
          <Link to="/cookie-policy" className="font-semibold text-purple-accent hover:underline">
            Cookie Policy
          </Link>{' '}
          and{' '}
          <Link to="/privacy-policy" className="font-semibold text-purple-accent hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
      <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
        <Button size="sm" variant="outline" onClick={() => handleConsent(false)}>
          Essential Only
        </Button>
        <Button size="sm" variant="primary" onClick={() => handleConsent(true)}>
          Accept
        </Button>
      </div>
    </div>
  );
}
