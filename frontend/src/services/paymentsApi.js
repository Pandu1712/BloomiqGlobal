import { api } from './api';

export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const paymentsApi = {
  createOrder: (payload) =>
    api.post('/api/v1/payments/create-order', payload).then((r) => r.data.data),
  verifyPayment: (payload) => api.post('/api/v1/payments/verify', payload).then((r) => r.data),
  recordFailure: (payload) => api.post('/api/v1/payments/failure', payload).then((r) => r.data),
  retryOrder: (orderId) => api.post(`/api/v1/payments/retry/${orderId}`).then((r) => r.data.data),

  getReconciliation: () =>
    api.get('/api/v1/admin/payments/reconciliation').then((r) => r.data.data),
  processRefund: (paymentId, payload) =>
    api.post(`/api/v1/admin/payments/${paymentId}/refund`, payload).then((r) => r.data)
};
