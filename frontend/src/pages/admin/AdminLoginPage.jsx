import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { FormField, Input } from '../../components/forms/FormControls';
import { adminCrmApi } from '../../services/adminCrmApi';
import { useAuthStore } from '../../store/useAuthStore';
import { useAppStore } from '../../store/useAppStore';

const schema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required')
});

export function AdminLoginPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const addToast = useAppStore((s) => s.addToast);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: adminCrmApi.adminLogin,
    onSuccess: (data) => {
      setUser(data.user);
      addToast({ title: 'Signed In', message: 'Welcome to BloomIQ Admin CRM.', type: 'success' });
      navigate('/admin');
    },
    onError: (err) => {
      addToast({ title: 'Login Failed', message: err.message, type: 'error' });
    }
  });

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Card tone="blue" className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Staff &amp; Admin Login</h1>
          <p className="mt-1 text-sm text-navy-muted">
            Sign in with your BloomIQ Global staff account.
          </p>
        </div>
        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
          <FormField label="Staff Email" htmlFor="adm_email" required error={errors.email?.message}>
            <Input id="adm_email" type="email" {...register('email')} />
          </FormField>
          <FormField label="Password" htmlFor="adm_pass" required error={errors.password?.message}>
            <Input id="adm_pass" type="password" {...register('password')} />
          </FormField>
          <Button type="submit" variant="primary" className="w-full" disabled={mutation.isPending}>
            {mutation.isPending ? 'Signing in...' : 'Sign In to Admin CRM'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
