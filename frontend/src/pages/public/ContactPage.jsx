import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { FormField, Input, Textarea } from '../../components/forms/FormControls';
import { publicApi } from '../../services/publicApi';
import { useAppStore } from '../../store/useAppStore';

const contactSchema = z.object({
  full_name: z.string().trim().min(2, 'Name is required'),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().optional(),
  subject: z.string().trim().min(3, 'Subject is required'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters')
});

export function ContactPage() {
  const addToast = useAppStore((s) => s.addToast);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({ resolver: zodResolver(contactSchema) });

  const mutation = useMutation({
    mutationFn: publicApi.submitContact,
    onSuccess: (res) => {
      addToast({ title: 'Message Sent', message: res.message, type: 'success' });
      reset();
    },
    onError: (err) => {
      addToast({ title: 'Failed to send', message: err.message, type: 'error' });
    }
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact Us' }]} />
      <div>
        <h1 className="font-display text-3xl font-bold text-navy">Contact Us</h1>
        <p className="mt-1.5 text-sm text-navy-muted">
          Reach the BloomIQ Global counselling and support team.
        </p>
      </div>

      <Card tone="white">
        <form onSubmit={handleSubmit((vals) => mutation.mutate(vals))} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Full Name"
              htmlFor="contact_name"
              required
              error={errors.full_name?.message}
            >
              <Input id="contact_name" {...register('full_name')} />
            </FormField>
            <FormField label="Email" htmlFor="contact_email" required error={errors.email?.message}>
              <Input id="contact_email" type="email" {...register('email')} />
            </FormField>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Phone" htmlFor="contact_phone">
              <Input id="contact_phone" {...register('phone')} />
            </FormField>
            <FormField
              label="Subject"
              htmlFor="contact_subject"
              required
              error={errors.subject?.message}
            >
              <Input id="contact_subject" {...register('subject')} />
            </FormField>
          </div>
          <FormField
            label="Message"
            htmlFor="contact_message"
            required
            error={errors.message?.message}
          >
            <Textarea id="contact_message" {...register('message')} />
          </FormField>
          <Button type="submit" variant="primary" disabled={mutation.isPending}>
            {mutation.isPending ? 'Sending...' : 'Send Message'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
