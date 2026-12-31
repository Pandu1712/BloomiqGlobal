import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { FormField, Select, Textarea } from '../../components/forms/FormControls';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { studentApi } from '../../services/studentApi';
import { publicApi } from '../../services/publicApi';
import { useAppStore } from '../../store/useAppStore';

export function StudentApplicationsPage() {
  const addToast = useAppStore((s) => s.addToast);
  const queryClient = useQueryClient();

  const [countrySlug, setCountrySlug] = useState('');
  const [universityId, setUniversityId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedAppId, setSelectedAppId] = useState(null);

  const { data: applications = [], error } = useQuery({
    queryKey: ['student-applications'],
    queryFn: studentApi.listApplications,
    retry: false
  });

  const { data: countries = [] } = useQuery({
    queryKey: ['public-countries-list'],
    queryFn: () => publicApi.getCountries()
  });

  const { data: universitiesRes } = useQuery({
    queryKey: ['public-unis-by-country', countrySlug],
    queryFn: () => publicApi.getUniversities({ country: countrySlug || undefined, limit: 50 })
  });

  const { data: coursesRes } = useQuery({
    queryKey: ['public-courses-list', universityId],
    queryFn: () => publicApi.getCourses({ limit: 50 })
  });

  const { data: detail } = useQuery({
    queryKey: ['student-app-detail', selectedAppId],
    queryFn: () => studentApi.getApplicationDetail(selectedAppId),
    enabled: Boolean(selectedAppId)
  });

  const createMutation = useMutation({
    mutationFn: () =>
      studentApi.createApplication({
        university_id: Number(universityId),
        course_id: Number(courseId),
        notes: notes || undefined
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-applications'] });
      addToast({ title: 'Application Draft Created', type: 'success' });
      setNotes('');
    },
    onError: (err) => addToast({ title: 'Failed', message: err.message, type: 'error' })
  });

  const submitMutation = useMutation({
    mutationFn: studentApi.submitApplication,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-applications'] });
      queryClient.invalidateQueries({ queryKey: ['student-app-detail', selectedAppId] });
      addToast({ title: 'Application Submitted', type: 'success' });
    }
  });

  if (error) return <ErrorState message={error.message} />;

  const universities = universitiesRes?.data || [];
  const courses = coursesRes?.data || [];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">My Applications</h1>

      <Card tone="lavender" className="space-y-4">
        <h2 className="font-display text-lg font-bold text-navy">Create New Application</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <FormField label="Country">
            <Select value={countrySlug} onChange={(e) => setCountrySlug(e.target.value)}>
              <option value="">All Countries</option>
              {countries.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="University" required>
            <Select value={universityId} onChange={(e) => setUniversityId(e.target.value)}>
              <option value="">Select university</option>
              {universities.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Course" required>
            <Select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">Select course</option>
              {courses.map((co) => (
                <option key={co.id} value={co.id}>
                  {co.title}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
        <FormField label="Notes">
          <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </FormField>
        <Button
          variant="primary"
          size="sm"
          disabled={!universityId || !courseId || createMutation.isPending}
          onClick={() => createMutation.mutate()}
        >
          Create Application Draft
        </Button>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-3">
          {applications.length === 0 ? (
            <EmptyState
              title="No applications yet"
              description="Create your first university application above."
            />
          ) : (
            applications.map((app) => (
              <Card key={app.id} tone="white" className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display font-bold text-navy">{app.course_title}</p>
                    <p className="text-xs text-navy-muted">
                      {app.university_name} · {app.application_number}
                    </p>
                  </div>
                  <Badge tone="lavender">{app.current_status.replace('_', ' ')}</Badge>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setSelectedAppId(app.id)}>
                    View Details
                  </Button>
                  {app.current_status === 'draft' && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => submitMutation.mutate(app.id)}
                    >
                      Submit Application
                    </Button>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>

        <div className="lg:col-span-6">
          {detail ? (
            <Card tone="white" className="space-y-4">
              <h3 className="font-display text-lg font-bold text-navy">
                {detail.application_number}
              </h3>
              <p className="text-xs text-navy-muted">
                Counsellor: <strong>{detail.counsellor_name || 'To be assigned'}</strong>
              </p>
              <div>
                <p className="font-display text-sm font-bold text-navy mb-2">Required Tasks</p>
                <ul className="space-y-1 text-xs text-navy-muted">
                  {detail.checklists?.map((item) => (
                    <li key={item.id}>
                      {item.is_completed ? '✓' : '○'} {item.title}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-display text-sm font-bold text-navy mb-2">Status History</p>
                <ul className="space-y-1.5 text-xs text-navy-muted">
                  {detail.history?.map((h) => (
                    <li key={h.id}>
                      <strong>{h.new_status}</strong> — {h.remarks || 'Updated'}
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          ) : (
            <EmptyState
              title="Select an application"
              description="Click View Details to inspect tasks, counsellor, and status history."
            />
          )}
        </div>
      </div>
    </div>
  );
}
