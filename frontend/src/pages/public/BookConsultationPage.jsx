import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, CheckCircle2, Clock, Tag } from 'lucide-react';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { FormField, Input, Select, Textarea } from '../../components/forms/FormControls';
import { publicApi } from '../../services/publicApi';
import { bookingsApi } from '../../services/bookingsApi';
import { useAppStore } from '../../store/useAppStore';

const bookingSchema = z.object({
  customer_name: z.string().trim().min(2, 'Full name is required'),
  customer_email: z.string().trim().email('Valid email is required'),
  customer_phone: z.string().trim().min(7, 'Phone number is required'),
  notes: z.string().trim().optional()
});

export function BookConsultationPage() {
  const [searchParams] = useSearchParams();
  const addToast = useAppStore((s) => s.addToast);

  const preselectedId = Number(searchParams.get('service'));
  const [selectedServiceIds, setSelectedServiceIds] = useState(
    preselectedId ? [preselectedId] : []
  );
  const [consultationMode, setConsultationMode] = useState('online');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const { data: services = [] } = useQuery({
    queryKey: ['public-services'],
    queryFn: publicApi.getServices
  });

  const { data: slots = [], isLoading: slotsLoading } = useQuery({
    queryKey: ['booking-slots', selectedDate, consultationMode],
    queryFn: () =>
      bookingsApi.getAvailableSlots({
        date: selectedDate || undefined,
        mode: consultationMode
      })
  });

  const bookableServices = useMemo(
    () => services.filter((s) => s.is_bookable !== false),
    [services]
  );

  const subtotal = useMemo(() => {
    return bookableServices
      .filter((s) => selectedServiceIds.includes(s.id))
      .reduce((sum, s) => {
        const price =
          s.discount_price !== null && s.discount_price !== undefined
            ? Number(s.discount_price)
            : Number(s.price_amount);
        return sum + price;
      }, 0);
  }, [bookableServices, selectedServiceIds]);

  const discountAmount = appliedCoupon?.discountAmount || 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const toggleService = (id) => {
    setAppliedCoupon(null);
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const couponMutation = useMutation({
    mutationFn: () => bookingsApi.validateCoupon({ code: couponInput.trim(), subtotal }),
    onSuccess: (data) => {
      setAppliedCoupon(data);
      addToast({ title: 'Coupon Applied', message: `${data.code} applied.`, type: 'success' });
    },
    onError: (err) => {
      setAppliedCoupon(null);
      addToast({ title: 'Invalid Coupon', message: err.message, type: 'error' });
    }
  });

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({ resolver: zodResolver(bookingSchema) });

  const bookingMutation = useMutation({
    mutationFn: (formValues) =>
      bookingsApi.createBooking({
        slot_id: selectedSlotId,
        service_ids: selectedServiceIds,
        consultation_mode: consultationMode,
        coupon_code: appliedCoupon?.code || undefined,
        ...formValues
      }),
    onSuccess: (res) => {
      setConfirmedBooking(res.data);
      addToast({ title: 'Booking Created', message: res.message, type: 'success' });
    },
    onError: (err) => {
      addToast({ title: 'Booking Failed', message: err.message, type: 'error' });
    }
  });

  if (confirmedBooking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <Card tone="mint" className="space-y-4 text-center p-8">
          <CheckCircle2 className="mx-auto h-10 w-10 text-purple-accent" />
          <h1 className="font-display text-2xl font-bold text-navy">
            {confirmedBooking.requiresPayment
              ? 'Booking Pending Payment'
              : 'Consultation Confirmed'}
          </h1>
          <p className="text-sm text-navy-muted">
            Reference: <strong className="text-navy">{confirmedBooking.bookingReference}</strong>
          </p>
          <p className="text-sm text-navy">
            Total:{' '}
            <strong>
              {confirmedBooking.currencyCode} {confirmedBooking.totalAmount}
            </strong>
          </p>
          <Button variant="primary" onClick={() => setConfirmedBooking(null)}>
            Book Another Session
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Book Consultation' }]} />
      <div>
        <h1 className="font-display text-3xl font-bold text-navy">
          Book a Consultation or Service
        </h1>
        <p className="mt-1.5 text-sm text-navy-muted">
          Select services, choose an available date and time slot, apply a coupon if applicable, and
          confirm.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Select Services */}
          <Card tone="white" className="space-y-3">
            <h2 className="font-display text-lg font-bold text-navy">1. Select Service(s)</h2>
            {bookableServices.length === 0 ? (
              <EmptyState
                title="No bookable services yet"
                description="Admin-published services will appear here."
              />
            ) : (
              <div className="space-y-2.5">
                {bookableServices.map((svc) => {
                  const checked = selectedServiceIds.includes(svc.id);
                  const price =
                    svc.discount_price !== null && svc.discount_price !== undefined
                      ? Number(svc.discount_price)
                      : Number(svc.price_amount);
                  return (
                    <label
                      key={svc.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                        checked
                          ? 'border-purple-accent bg-lavender-soft/50'
                          : 'border-navy/10 hover:bg-cream-soft'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleService(svc.id)}
                          className="rounded border-navy/20 text-purple-accent"
                        />
                        <div>
                          <p className="font-display text-sm font-bold text-navy">{svc.title}</p>
                          <p className="text-xs text-navy-muted">{svc.category_name}</p>
                        </div>
                      </div>
                      <Badge tone={price === 0 ? 'mint' : 'lavender'}>
                        {price === 0 ? 'Free' : `${svc.currency_code} ${price}`}
                      </Badge>
                    </label>
                  );
                })}
              </div>
            )}
          </Card>

          {/* 2. Consultation Mode & Available Slot */}
          <Card tone="white" className="space-y-4">
            <h2 className="font-display text-lg font-bold text-navy">
              2. Select Mode, Date &amp; Time Slot
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="Consultation Mode" htmlFor="mode">
                <Select
                  id="mode"
                  value={consultationMode}
                  onChange={(e) => {
                    setConsultationMode(e.target.value);
                    setSelectedSlotId(null);
                  }}
                >
                  <option value="online">Online Video Call</option>
                  <option value="phone">Phone Consultation</option>
                  <option value="in_person">In-Person (if configured)</option>
                </Select>
              </FormField>
              <FormField label="Filter Date (Optional)" htmlFor="slot_date">
                <Input
                  id="slot_date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setSelectedSlotId(null);
                  }}
                />
              </FormField>
            </div>

            {slotsLoading ? (
              <p className="text-sm text-navy-muted">Loading available slots...</p>
            ) : slots.length === 0 ? (
              <EmptyState
                title="No available slots"
                description="Please select another date or consultation mode."
              />
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {slots.map((slot) => {
                  const active = selectedSlotId === slot.id;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedSlotId(slot.id)}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs cursor-pointer transition-colors ${
                        active
                          ? 'border-purple-accent bg-lavender-soft text-navy font-semibold'
                          : 'border-navy/12 hover:bg-cream-soft text-navy-muted'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-purple-accent" />
                        {String(slot.slot_date).slice(0, 10)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {String(slot.start_time).slice(0, 5)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          {/* 3. Student Details */}
          <Card tone="lavender" className="space-y-4">
            <h2 className="font-display text-lg font-bold text-navy">3. Student Information</h2>
            <form
              id="booking-form"
              onSubmit={handleSubmit((vals) => {
                if (selectedServiceIds.length === 0) {
                  addToast({
                    title: 'Select a service',
                    message: 'Please select at least one service.',
                    type: 'error'
                  });
                  return;
                }
                if (!selectedSlotId) {
                  addToast({
                    title: 'Select a slot',
                    message: 'Please select an available time slot.',
                    type: 'error'
                  });
                  return;
                }
                bookingMutation.mutate(vals);
              })}
              className="space-y-3.5"
            >
              <FormField
                label="Full Name"
                htmlFor="b_name"
                required
                error={errors.customer_name?.message}
              >
                <Input id="b_name" {...register('customer_name')} />
              </FormField>
              <div className="grid gap-3 sm:grid-cols-2">
                <FormField
                  label="Email"
                  htmlFor="b_email"
                  required
                  error={errors.customer_email?.message}
                >
                  <Input id="b_email" type="email" {...register('customer_email')} />
                </FormField>
                <FormField
                  label="Phone"
                  htmlFor="b_phone"
                  required
                  error={errors.customer_phone?.message}
                >
                  <Input id="b_phone" {...register('customer_phone')} />
                </FormField>
              </div>
              <FormField label="Notes / Questions" htmlFor="b_notes">
                <Textarea id="b_notes" rows={3} {...register('notes')} />
              </FormField>
            </form>
          </Card>
        </div>

        {/* Summary & Coupon */}
        <div className="lg:col-span-5">
          <Card tone="white" className="sticky top-24 space-y-5">
            <h2 className="font-display text-lg font-bold text-navy">Booking Summary</h2>

            <div className="space-y-2 border-b border-navy/8 pb-4 text-sm">
              <div className="flex justify-between text-navy-muted">
                <span>Selected Services</span>
                <span>{selectedServiceIds.length}</span>
              </div>
              <div className="flex justify-between text-navy-muted">
                <span>Subtotal</span>
                <span>INR {subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-purple-accent font-medium">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span>- INR {discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 font-display text-base font-bold text-navy">
                <span>Total</span>
                <span>INR {finalTotal.toFixed(2)}</span>
              </div>
            </div>

            {subtotal > 0 && (
              <div className="flex gap-2">
                <Input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code"
                  aria-label="Coupon code"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={!couponInput.trim() || couponMutation.isPending}
                  onClick={() => couponMutation.mutate()}
                >
                  <Tag className="h-4 w-4" />
                  Apply
                </Button>
              </div>
            )}

            <Button
              type="submit"
              form="booking-form"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={bookingMutation.isPending}
            >
              {bookingMutation.isPending
                ? 'Confirming...'
                : finalTotal > 0
                  ? 'Confirm & Proceed to Payment'
                  : 'Confirm Free Booking'}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
