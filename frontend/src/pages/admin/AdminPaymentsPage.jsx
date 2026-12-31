import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { paymentsApi } from '../../services/paymentsApi';
import { useAppStore } from '../../store/useAppStore';

export function AdminPaymentsPage() {
  const addToast = useAppStore((s) => s.addToast);
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-reconciliation'],
    queryFn: paymentsApi.getReconciliation,
    retry: false
  });

  const refundMutation = useMutation({
    mutationFn: ({ paymentId }) =>
      paymentsApi.processRefund(paymentId, { reason: 'Admin processed refund' }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-reconciliation'] });
      addToast({ title: 'Refund Processed', message: res.data.refundReference, type: 'success' });
    },
    onError: (err) => addToast({ title: 'Refund Failed', message: err.message, type: 'error' })
  });

  if (isLoading) return <p className="text-sm text-navy-muted">Loading reconciliation report...</p>;
  if (error) return <ErrorState message={error.message} />;

  const summary = data?.summary || {};
  const payments = data?.recentPayments || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">
          Payments, Refunds &amp; Reconciliation
        </h1>
        <p className="text-sm text-navy-muted">
          Razorpay transactions, GST tax collection, and refund processing.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card tone="mint" className="p-5">
          <p className="text-xs text-navy-muted">Captured Revenue (INR)</p>
          <p className="font-display text-2xl font-bold text-navy">{summary.capturedAmount || 0}</p>
        </Card>
        <Card tone="lavender" className="p-5">
          <p className="text-xs text-navy-muted">Tax Collected (INR)</p>
          <p className="font-display text-2xl font-bold text-navy">
            {summary.totalTaxCollected || 0}
          </p>
        </Card>
        <Card tone="peach" className="p-5">
          <p className="text-xs text-navy-muted">Total Refunded (INR)</p>
          <p className="font-display text-2xl font-bold text-navy">{summary.totalRefunded || 0}</p>
        </Card>
        <Card tone="blue" className="p-5">
          <p className="text-xs text-navy-muted">Net Revenue (INR)</p>
          <p className="font-display text-2xl font-bold text-navy">{summary.netRevenue || 0}</p>
        </Card>
      </div>

      {payments.length === 0 ? (
        <EmptyState
          title="No payments recorded yet"
          description="Razorpay transactions will appear here."
        />
      ) : (
        <div className="space-y-3">
          {payments.map((p) => (
            <Card
              key={p.id}
              tone="white"
              className="flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="font-display font-bold text-navy">
                  {p.payment_reference} · {p.full_name}
                </p>
                <p className="text-xs text-navy-muted">
                  {p.order_number} · {p.currency_code} {p.amount} · Gateway Order:{' '}
                  {p.gateway_order_id}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Badge tone={p.status === 'captured' ? 'mint' : 'peach'}>{p.status}</Badge>
                {p.status === 'captured' && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={refundMutation.isPending}
                    onClick={() => refundMutation.mutate({ paymentId: p.id })}
                  >
                    Process Refund
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
