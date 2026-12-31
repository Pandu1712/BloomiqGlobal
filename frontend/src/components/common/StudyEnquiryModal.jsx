import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { FormField, Input, Textarea } from '../forms/FormControls';
import { publicApi } from '../../services/publicApi';
import { useAppStore } from '../../store/useAppStore';

const enquirySchema = z.object({
  full_name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().min(7, 'Phone number is required'),
  preferred_country: z.string().trim().optional(),
  preferred_intake: z.string().trim().optional(),
  message: z.string().trim().optional()
});

export function StudyEnquiryModal({ isOpen, onClose, defaultCountry = '', contextLabel = '' }) {
  const addToast = useAppStore((s) => s.addToast);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      preferred_country: defaultCountry,
      message: contextLabel ? `Enquiry regarding: ${contextLabel}` : ''
    }
  });

  const mutation = useMutation({
    mutationFn: publicApi.submitEnquiry,
    onSuccess: (res) => {
      addToast({ title: 'Enquiry Submitted', message: res.message, type: 'success' });
      reset();
      onClose?.();
    },
    onError: (err) => {
      addToast({ title: 'Submission Failed', message: err.message, type: 'error' });
    }
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Submit Study Abroad Enquiry"
      subtitle={contextLabel || 'Our counsellors will get back to you with verified details.'}
    >
      <form onSubmit={handleSubmit((vals) => mutation.mutate(vals))} className="space-y-3.5">
        <FormField label="Full Name" htmlFor="enq_name" required error={errors.full_name?.message}>
          <Input id="enq_name" {...register('full_name')} />
        </FormField>
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="Email" htmlFor="enq_email" required error={errors.email?.message}>
            <Input id="enq_email" type="email" {...register('email')} />
          </FormField>
          <FormField label="Phone" htmlFor="enq_phone" required error={errors.phone?.message}>
            <Input id="enq_phone" {...register('phone')} />
          </FormField>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="Preferred Country" htmlFor="enq_country">
            <Input id="enq_country" {...register('preferred_country')} />
          </FormField>
          <FormField label="Target Intake" htmlFor="enq_intake">
            <Input
              id="enq_intake"
              placeholder="Fall 2026 / Jan 2027"
              {...register('preferred_intake')}
            />
          </FormField>
        </div>
        <FormField label="Message" htmlFor="enq_message">
          <Textarea id="enq_message" rows={3} {...register('message')} />
        </FormField>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={mutation.isPending}>
            {mutation.isPending ? 'Submitting...' : 'Submit Enquiry'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
