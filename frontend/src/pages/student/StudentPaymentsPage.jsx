import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CreditCard, Download } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { studentApi } from '../../services/studentApi';
import { loadRazorpayScript, paymentsApi } from '../../services/paymentsApi';
import { useAppStore } from '../../store/useAppStore';

export function StudentPaymentsPage() {
  const addToast = useAppStore((s) => s.addToast);
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['student-payments'],
    queryFn: studentApi.getPayments,
    retry: false
  });

  const handleDownloadInvoice = async (invoiceId) => {
    try {
      const inv = await studentApi.downloadInvoice(invoiceId);
      addToast({
        title: `Invoice ${inv.invoice_number}`,
        message: `Total: ${inv.currency_code} ${inv.total_amount} (Tax: ${inv.tax_amount})`,
        type: 'success'
      });
    } catch (err) {
      addToast({ title: 'Invoice Error', message: err.message, type: 'error' });
    }
  };

  const handlePayOrRetryOrder = async (orderId) => {
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        addToast({
          title: 'Checkout Unavailable',
          message: 'Unable to load Razorpay Checkout.',
          type: 'error'
        });
        return;
      }

      const orderData = await paymentsApi.retryOrder(orderId);
      if (!orderData.razorpayKeyId) {
        addToast({
          title: 'Razorpay Sandbox Not Configured',
          message: `Order ${orderData.razorpayOrderId} created. Configure RAZORPAY_KEY_ID to open Checkout.`,
          type: 'info'
        });
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.razorpayKeyId,
        amount: orderData.amountPaise,
        currency: orderData.currency,
        name: 'BloomIQ Global',
        description: `Order ${orderData.orderNumber}`,
        order_id: orderData.razorpayOrderId,
        handler: async (response) => {
          try {
            await paymentsApi.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            queryClient.invalidateQueries({ queryKey: ['student-payments'] });
            addToast({ title: 'Payment Verified', message: 'Invoice generated.', type: 'success' });
          } catch (err) {
            addToast({ title: 'Verification Failed', message: err.message, type: 'error' });
          }
        }
      });

      rzp.on('payment.failed', async (resp) => {
        await paymentsApi.recordFailure({
          razorpay_order_id: orderData.razorpayOrderId,
          reason: resp.error?.description
        });
        queryClient.invalidateQueries({ queryKey: ['student-payments'] });
        addToast({
          title: 'Payment Failed',
          message: resp.error?.description || 'Please retry.',
          type: 'error'
        });
      });

      rzp.open();
    } catch (err) {
      addToast({ title: 'Payment Error', message: err.message, type: 'error' });
    }
  };

  if (isLoading) return <p className="text-sm text-navy-muted">Loading payment history...</p>;
  if (error) return <ErrorState message={error.message} />;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">
        Payments, Invoices &amp; Refunds
      </h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card tone="white" className="space-y-3">
          <h2 className="font-display text-lg font-bold text-navy">Payment History</h2>
          {data?.payments?.length > 0 ? (
            <div className="space-y-2.5">
              {data.payments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-navy/8 p-3 text-sm"
                >
                  <div>
                    <p className="font-bold text-navy">{p.payment_reference}</p>
                    <p className="text-xs text-navy-muted">
                      {p.currency_code} {p.amount}
                    </p>
                  </div>
                  <Badge tone={p.status === 'captured' ? 'mint' : 'peach'}>{p.status}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No payments yet"
              description="Completed payments will appear here."
            />
          )}
        </Card>

        <Card tone="white" className="space-y-3">
          <h2 className="font-display text-lg font-bold text-navy">Invoices</h2>
          {data?.invoices?.length > 0 ? (
            <div className="space-y-2.5">
              {data.invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between rounded-xl border border-navy/8 p-3 text-sm"
                >
                  <div>
                    <p className="font-bold text-navy">{inv.invoice_number}</p>
                    <p className="text-xs text-navy-muted">
                      {inv.currency_code} {inv.total_amount}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => handleDownloadInvoice(inv.id)}>
                    <Download className="h-4 w-4" />
                    Invoice
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No invoices yet"
              description="Invoices for paid services will appear here."
            />
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card tone="peach" className="space-y-3">
          <h2 className="font-display text-lg font-bold text-navy">
            Pending Payments ({data?.pendingOrders?.length || 0})
          </h2>
          {data?.pendingOrders?.length > 0 ? (
            data.pendingOrders.map((o) => (
              <div
                key={o.id}
                className="rounded-xl bg-white p-3 text-sm flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-bold text-navy">{o.order_number}</p>
                  <p className="text-xs text-navy-muted">
                    {o.currency_code} {o.total_amount}
                  </p>
                </div>
                <Button size="sm" variant="primary" onClick={() => handlePayOrRetryOrder(o.id)}>
                  <CreditCard className="h-4 w-4" />
                  Pay Now
                </Button>
              </div>
            ))
          ) : (
            <p className="text-sm text-navy-muted">No pending payments.</p>
          )}
        </Card>

        <Card tone="lavender" className="space-y-3">
          <h2 className="font-display text-lg font-bold text-navy">
            Refunds ({data?.refunds?.length || 0})
          </h2>
          {data?.refunds?.length > 0 ? (
            data.refunds.map((r) => (
              <div key={r.id} className="rounded-xl bg-white p-3 text-sm flex justify-between">
                <span>{r.refund_reference}</span>
                <Badge tone="blue">{r.status}</Badge>
              </div>
            ))
          ) : (
            <p className="text-sm text-navy-muted">No refund records.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
