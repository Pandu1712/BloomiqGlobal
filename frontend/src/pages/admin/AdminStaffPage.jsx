import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { FormField, Input, Select } from '../../components/forms/FormControls';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { adminCrmApi } from '../../services/adminCrmApi';
import { useAppStore } from '../../store/useAppStore';

export function AdminStaffPage() {
  const addToast = useAppStore((s) => s.addToast);
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset } = useForm();

  const { data: staff = [], error } = useQuery({
    queryKey: ['admin-staff'],
    queryFn: adminCrmApi.listStaff,
    retry: false
  });

  const createMutation = useMutation({
    mutationFn: adminCrmApi.createStaff,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-staff'] });
      addToast({ title: 'Staff account created', type: 'success' });
      reset();
    },
    onError: (err) => addToast({ title: 'Failed', message: err.message, type: 'error' })
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => adminCrmApi.updateStaffStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-staff'] });
      addToast({ title: 'Staff status updated', type: 'success' });
    },
    onError: (err) => addToast({ title: 'Failed', message: err.message, type: 'error' })
  });

  if (error) return <ErrorState message={error.message} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">Staff &amp; Role Management</h1>
        <p className="text-sm text-navy-muted">
          Create staff accounts, assign roles, and activate or deactivate access.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card tone="lavender" className="lg:col-span-5">
          <h2 className="font-display text-base font-bold text-navy mb-4">Create Staff Member</h2>
          <form onSubmit={handleSubmit((v) => createMutation.mutate(v))} className="space-y-3">
            <FormField label="Full Name" required>
              <Input {...register('full_name', { required: true })} />
            </FormField>
            <FormField label="Email" required>
              <Input type="email" {...register('email', { required: true })} />
            </FormField>
            <FormField label="Password" required>
              <Input type="password" {...register('password', { required: true })} />
            </FormField>
            <FormField label="Role" required>
              <Select {...register('role', { required: true })}>
                <option value="COUNSELLOR">Counsellor</option>
                <option value="APPLICATION_MANAGER">Application Manager</option>
                <option value="DOCUMENT_VERIFIER">Document Verifier</option>
                <option value="FINANCE_MANAGER">Finance Manager</option>
                <option value="CONTENT_MANAGER">Content Manager</option>
                <option value="ADMIN">Admin</option>
              </Select>
            </FormField>
            <Button type="submit" variant="primary" size="sm" disabled={createMutation.isPending}>
              Create Staff
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-7 space-y-3">
          {staff.length === 0 ? (
            <EmptyState title="No staff accounts" description="Create your first staff member." />
          ) : (
            staff.map((member) => (
              <Card
                key={member.id}
                tone="white"
                className="flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="font-display font-bold text-navy">{member.full_name}</p>
                  <p className="text-xs text-navy-muted">
                    {member.email} · {member.roles?.join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={member.status === 'active' ? 'mint' : 'peach'}>
                    {member.status}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      statusMutation.mutate({
                        id: member.id,
                        status: member.status === 'active' ? 'inactive' : 'active'
                      })
                    }
                  >
                    {member.status === 'active' ? 'Deactivate' : 'Activate'}
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
