import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { FormField, Input } from '../../components/forms/FormControls';
import { authApi } from '../../services/studentApi';
import { useAppStore } from '../../store/useAppStore';

const registerSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().min(7, 'Phone is required').optional(),
  password: z
    .string()
    .min(8, 'Min 8 characters')
    .regex(/[A-Z]/, 'Include an uppercase letter')
    .regex(/[a-z]/, 'Include a lowercase letter')
    .regex(/[0-9]/, 'Include a number')
});

export function StudentRegisterPage() {
  const navigate = useNavigate();
  const addToast = useAppStore((s) => s.addToast);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({ resolver: zodResolver(registerSchema) });

  const mutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (res) => {
      addToast({ title: 'Account Created', message: res.message, type: 'success' });
      navigate('/login');
    },
    onError: (err) => {
      addToast({ title: 'Registration failed', message: err.message, type: 'error' });
    }
  });

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Card tone="white" className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Student Registration</h1>
          <p className="mt-1 text-sm text-navy-muted">
            Create your BloomIQ Global student portal account.
          </p>
        </div>
        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
          <FormField
            label="Full Name"
            htmlFor="reg_name"
            required
            error={errors.full_name?.message}
          >
            <Input id="reg_name" {...register('full_name')} />
          </FormField>
          <FormField label="Email" htmlFor="reg_email" required error={errors.email?.message}>
            <Input id="reg_email" type="email" {...register('email')} />
          </FormField>
          <FormField label="Phone" htmlFor="reg_phone" error={errors.phone?.message}>
            <Input id="reg_phone" {...register('phone')} />
          </FormField>
          <FormField
            label="Password"
            htmlFor="reg_password"
            required
            error={errors.password?.message}
          >
            <Input id="reg_password" type="password" {...register('password')} />
          </FormField>
          <Button type="submit" variant="primary" className="w-full" disabled={mutation.isPending}>
            {mutation.isPending ? 'Creating account...' : 'Register'}
          </Button>
        </form>
        <p className="text-center text-xs text-navy-muted">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-purple-accent hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
