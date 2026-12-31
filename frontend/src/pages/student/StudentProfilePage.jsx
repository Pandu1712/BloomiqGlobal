import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { FormField, Input } from '../../components/forms/FormControls';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { studentApi } from '../../services/studentApi';
import { useAppStore } from '../../store/useAppStore';

export function StudentProfilePage() {
  const addToast = useAppStore((s) => s.addToast);
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['student-profile'],
    queryFn: studentApi.getProfile,
    retry: false
  });

  const profileForm = useForm();
  const eduForm = useForm();
  const workForm = useForm();
  const testForm = useForm();

  const updateProfileMutation = useMutation({
    mutationFn: (vals) =>
      studentApi.updateProfile({
        full_name: vals.full_name,
        phone: vals.phone,
        current_city: vals.current_city,
        current_state: vals.current_state,
        passport_number_masked: vals.passport_number_masked,
        guardian_name: vals.guardian_name,
        preferences: {
          preferred_countries: vals.preferred_countries
            ? vals.preferred_countries
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : undefined,
          preferred_courses: vals.preferred_courses
            ? vals.preferred_courses
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
            : undefined,
          budget_max: vals.budget_max ? Number(vals.budget_max) : undefined
        }
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
      queryClient.invalidateQueries({ queryKey: ['student-dashboard'] });
      addToast({ title: 'Profile Saved', type: 'success' });
    },
    onError: (err) => addToast({ title: 'Save failed', message: err.message, type: 'error' })
  });

  const addEduMutation = useMutation({
    mutationFn: studentApi.addEducation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
      addToast({ title: 'Education added', type: 'success' });
      eduForm.reset();
    }
  });

  const addWorkMutation = useMutation({
    mutationFn: studentApi.addWorkExperience,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
      addToast({ title: 'Work experience added', type: 'success' });
      workForm.reset();
    }
  });

  const addTestMutation = useMutation({
    mutationFn: studentApi.addTestScore,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
      addToast({ title: 'Test score added', type: 'success' });
      testForm.reset();
    }
  });

  if (isLoading) return <CardSkeleton />;
  if (error) return <ErrorState message={error.message} />;

  const p = data?.profile || {};

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">My Student Profile</h1>

      <Card tone="lavender">
        <h2 className="font-display text-lg font-bold text-navy mb-4">
          Personal, Passport &amp; Preferences
        </h2>
        <form
          onSubmit={profileForm.handleSubmit((v) => updateProfileMutation.mutate(v))}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Full Name">
              <Input defaultValue={p.full_name} {...profileForm.register('full_name')} />
            </FormField>
            <FormField label="Phone">
              <Input defaultValue={p.phone} {...profileForm.register('phone')} />
            </FormField>
            <FormField label="City">
              <Input defaultValue={p.current_city} {...profileForm.register('current_city')} />
            </FormField>
            <FormField label="State">
              <Input defaultValue={p.current_state} {...profileForm.register('current_state')} />
            </FormField>
            <FormField label="Passport (Masked / Last 4)">
              <Input
                defaultValue={p.passport_number_masked}
                {...profileForm.register('passport_number_masked')}
              />
            </FormField>
            <FormField label="Guardian Name">
              <Input defaultValue={p.guardian_name} {...profileForm.register('guardian_name')} />
            </FormField>
            <FormField label="Preferred Countries (comma-separated)">
              <Input
                placeholder="United Kingdom, Germany"
                {...profileForm.register('preferred_countries')}
              />
            </FormField>
            <FormField label="Preferred Courses (comma-separated)">
              <Input
                placeholder="Data Science, MBA"
                {...profileForm.register('preferred_courses')}
              />
            </FormField>
            <FormField label="Max Annual Budget (INR)">
              <Input type="number" {...profileForm.register('budget_max')} />
            </FormField>
          </div>
          <Button type="submit" variant="primary" disabled={updateProfileMutation.isPending}>
            Save Profile
          </Button>
        </form>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card tone="white" className="space-y-4">
          <h2 className="font-display text-base font-bold text-navy">
            Education History ({data?.education?.length || 0})
          </h2>
          <form
            onSubmit={eduForm.handleSubmit((v) => addEduMutation.mutate(v))}
            className="space-y-2.5"
          >
            <Input
              placeholder="Level (bachelors/high_school)"
              defaultValue="bachelors"
              {...eduForm.register('level', { required: true })}
            />
            <Input
              placeholder="Institution Name"
              {...eduForm.register('institution_name', { required: true })}
            />
            <Input placeholder="Grade / CGPA" {...eduForm.register('grade_value')} />
            <Button type="submit" size="sm" variant="secondary">
              Add Education
            </Button>
          </form>
        </Card>

        <Card tone="white" className="space-y-4">
          <h2 className="font-display text-base font-bold text-navy">
            Work Experience ({data?.workExperience?.length || 0})
          </h2>
          <form
            onSubmit={workForm.handleSubmit((v) => addWorkMutation.mutate(v))}
            className="space-y-2.5"
          >
            <Input
              placeholder="Company Name"
              {...workForm.register('company_name', { required: true })}
            />
            <Input
              placeholder="Job Title"
              {...workForm.register('job_title', { required: true })}
            />
            <Button type="submit" size="sm" variant="secondary">
              Add Experience
            </Button>
          </form>
        </Card>

        <Card tone="white" className="space-y-4">
          <h2 className="font-display text-base font-bold text-navy">
            IELTS / PTE / GRE ({data?.testScores?.length || 0})
          </h2>
          <form
            onSubmit={testForm.handleSubmit((v) => addTestMutation.mutate(v))}
            className="space-y-2.5"
          >
            <Input
              placeholder="Test Type (IELTS/PTE/GRE)"
              defaultValue="IELTS"
              {...testForm.register('test_type', { required: true })}
            />
            <Input
              placeholder="Overall Score"
              {...testForm.register('overall_score', { required: true })}
            />
            <Button type="submit" size="sm" variant="secondary">
              Add Test Score
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
