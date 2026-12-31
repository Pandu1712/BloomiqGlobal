import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { FormField, Input, Select } from '../../components/forms/FormControls';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { adminServicesApi } from '../../services/adminServicesApi';
import { bookingsApi } from '../../services/bookingsApi';
import { useAppStore } from '../../store/useAppStore';

export function AdminServicesPage() {
  const [tab, setTab] = useState('services');
  const addToast = useAppStore((s) => s.addToast);
  const queryClient = useQueryClient();

  const { data: categories = [] } = useQuery({
    queryKey: ['public-service-categories'],
    queryFn: bookingsApi.getServiceCategories
  });

  const { data: services = [], error: servicesError } = useQuery({
    queryKey: ['admin-services-list'],
    queryFn: adminServicesApi.listServices,
    retry: false
  });

  const { data: slots = [] } = useQuery({
    queryKey: ['admin-slots-list'],
    queryFn: adminServicesApi.listSlots,
    retry: false
  });

  const serviceForm = useForm();
  const slotForm = useForm();

  const createServiceMutation = useMutation({
    mutationFn: adminServicesApi.createService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-services-list'] });
      addToast({ title: 'Service added', type: 'success' });
      serviceForm.reset();
    },
    onError: (err) => addToast({ title: 'Failed', message: err.message, type: 'error' })
  });

  const toggleServiceMutation = useMutation({
    mutationFn: ({ id, is_active }) => adminServicesApi.updateService(id, { is_active }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-services-list'] });
      addToast({ title: 'Service updated', type: 'success' });
    }
  });

  const createSlotMutation = useMutation({
    mutationFn: adminServicesApi.createSlot,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-slots-list'] });
      addToast({ title: 'Appointment slot created', type: 'success' });
      slotForm.reset();
    },
    onError: (err) => addToast({ title: 'Failed', message: err.message, type: 'error' })
  });

  if (servicesError) {
    return (
      <div className="space-y-4">
        <Breadcrumbs items={[{ label: 'Admin', to: '/admin' }, { label: 'Services & Slots' }]} />
        <ErrorState title="Admin authentication required" message={servicesError.message} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Admin', to: '/admin' }, { label: 'Services & Slots' }]} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">
            Consultancy Services &amp; Slots
          </h1>
          <p className="text-sm text-navy-muted">
            Manage service pricing, availability, and appointment slots.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={tab === 'services' ? 'primary' : 'outline'}
            onClick={() => setTab('services')}
          >
            Services
          </Button>
          <Button
            size="sm"
            variant={tab === 'slots' ? 'primary' : 'outline'}
            onClick={() => setTab('slots')}
          >
            Appointment Slots
          </Button>
        </div>
      </div>

      {tab === 'services' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card tone="lavender" className="lg:col-span-5">
            <h2 className="font-display text-base font-bold text-navy mb-4">Add Service</h2>
            <form
              onSubmit={serviceForm.handleSubmit((v) => createServiceMutation.mutate(v))}
              className="space-y-3"
            >
              <FormField label="Category" required>
                <Select {...serviceForm.register('category_id', { required: true })}>
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Service Title" required>
                <Input {...serviceForm.register('title', { required: true })} />
              </FormField>
              <div className="grid grid-cols-2 gap-2">
                <FormField label="Slug" required>
                  <Input
                    placeholder="profile-evaluation"
                    {...serviceForm.register('slug', { required: true })}
                  />
                </FormField>
                <FormField label="Type" required>
                  <Select {...serviceForm.register('service_type', { required: true })}>
                    <option value="free_consultation">Free Consultation</option>
                    <option value="paid_consultation">Paid Consultation</option>
                    <option value="package">Package</option>
                    <option value="addon">Addon</option>
                  </Select>
                </FormField>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <FormField label="Price (INR)" required>
                  <Input
                    type="number"
                    step="0.01"
                    {...serviceForm.register('price_amount', { required: true })}
                  />
                </FormField>
                <FormField label="Discount">
                  <Input type="number" step="0.01" {...serviceForm.register('discount_price')} />
                </FormField>
                <FormField label="Mins">
                  <Input
                    type="number"
                    defaultValue={30}
                    {...serviceForm.register('duration_minutes')}
                  />
                </FormField>
              </div>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={createServiceMutation.isPending}
              >
                Save Service
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-7 space-y-3">
            {services.length === 0 ? (
              <EmptyState
                title="No services yet"
                description="Create your first consultancy service."
              />
            ) : (
              services.map((s) => (
                <Card key={s.id} tone="white" className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-display font-bold text-navy">{s.title}</p>
                    <p className="text-xs text-navy-muted">
                      {s.category_name} · {s.currency_code} {s.price_amount}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={s.is_active ? 'mint' : 'peach'}>
                      {s.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        toggleServiceMutation.mutate({ id: s.id, is_active: !s.is_active })
                      }
                    >
                      {s.is_active ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card tone="lavender" className="lg:col-span-5">
            <h2 className="font-display text-base font-bold text-navy mb-4">
              Add Appointment Slot
            </h2>
            <form
              onSubmit={slotForm.handleSubmit((v) => createSlotMutation.mutate(v))}
              className="space-y-3"
            >
              <FormField label="Date" required>
                <Input type="date" {...slotForm.register('slot_date', { required: true })} />
              </FormField>
              <div className="grid grid-cols-2 gap-2">
                <FormField label="Start Time" required>
                  <Input type="time" {...slotForm.register('start_time', { required: true })} />
                </FormField>
                <FormField label="End Time" required>
                  <Input type="time" {...slotForm.register('end_time', { required: true })} />
                </FormField>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <FormField label="Mode" required>
                  <Select {...slotForm.register('consultation_mode', { required: true })}>
                    <option value="online">Online</option>
                    <option value="phone">Phone</option>
                    <option value="in_person">In-Person</option>
                  </Select>
                </FormField>
                <FormField label="Max Bookings">
                  <Input type="number" defaultValue={1} {...slotForm.register('max_bookings')} />
                </FormField>
              </div>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={createSlotMutation.isPending}
              >
                Create Slot
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-7 space-y-3">
            {slots.length === 0 ? (
              <EmptyState
                title="No slots created"
                description="Add appointment slots so students can book consultations."
              />
            ) : (
              slots.map((sl) => (
                <Card key={sl.id} tone="white" className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-display font-bold text-navy">
                      {String(sl.slot_date).slice(0, 10)} · {String(sl.start_time).slice(0, 5)} -{' '}
                      {String(sl.end_time).slice(0, 5)}
                    </p>
                    <p className="text-xs text-navy-muted">
                      Mode: {sl.consultation_mode} · Booked: {sl.booked_count}/{sl.max_bookings}
                    </p>
                  </div>
                  <Badge tone={sl.is_active ? 'mint' : 'peach'}>
                    {sl.is_active ? 'Active' : 'Disabled'}
                  </Badge>
                </Card>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
