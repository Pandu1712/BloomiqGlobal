import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { FormField, Input } from '../../components/forms/FormControls';
import { authApi } from '../../services/studentApi';
import { useAuthStore } from '../../store/useAuthStore';
import { useAppStore } from '../../store/useAppStore';

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required')
});

export function StudentLoginPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const addToast = useAppStore((s) => s.addToast);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({ resolver: zodResolver(loginSchema) });

  const mutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      setUser(data.user);
      addToast({ title: 'Welcome back', message: 'Signed in to Student Portal.', type: 'success' });
      navigate('/student');
    },
    onError: (err) => {
      addToast({ title: 'Login failed', message: err.message, type: 'error' });
    }
  });

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Card tone="lavender" className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Student Login</h1>
          <p className="mt-1 text-sm text-navy-muted">
            Access your applications, documents, and bookings.
          </p>
        </div>
        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
          <FormField label="Email" htmlFor="login_email" required error={errors.email?.message}>
            <Input id="login_email" type="email" {...register('email')} />
          </FormField>
          <FormField
            label="Password"
            htmlFor="login_password"
            required
            error={errors.password?.message}
          >
            <Input id="login_password" type="password" {...register('password')} />
          </FormField>
          <Button type="submit" variant="primary" className="w-full" disabled={mutation.isPending}>
            {mutation.isPending ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>
        <p className="text-center text-xs text-navy-muted">
          New to BloomIQ Global?{' '}
          <Link to="/register" className="font-semibold text-purple-accent hover:underline">
            Create student account
          </Link>
        </p>
      </Card>
    </div>
  );
}
