import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Card } from '../../components/ui/Card';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { publicApi } from '../../services/publicApi';

export function FaqsPage() {
  const [openId, setOpenId] = useState(null);
  const { data: faqs = [], isLoading } = useQuery({
    queryKey: ['public-faqs'],
    queryFn: publicApi.getFaqs
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'FAQs' }]} />
      <div>
        <h1 className="font-display text-3xl font-bold text-navy">Frequently Asked Questions</h1>
        <p className="mt-1.5 text-sm text-navy-muted">
          Answers on admissions, counselling, fees, and visas.
        </p>
      </div>

      {isLoading ? (
        <CardSkeleton />
      ) : faqs.length > 0 ? (
        <div className="space-y-3">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <Card key={faq.id} tone="white" className="p-0 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-display text-sm font-bold text-navy hover:bg-lavender-soft/30 cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-navy/8 px-6 py-4 text-sm text-navy-muted">
                    {faq.answer}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No FAQs published yet"
          description="FAQs added by the admin team will appear here."
        />
      )}
    </div>
  );
}
