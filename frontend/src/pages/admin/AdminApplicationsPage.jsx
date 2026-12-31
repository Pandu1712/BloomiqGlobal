import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Plus } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/forms/FormControls';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { adminCrmApi } from '../../services/adminCrmApi';
import { useAppStore } from '../../store/useAppStore';

const FALLBACK_STAGES = [
  'ENQUIRY_RECEIVED',
  'PROFILE_EVALUATION',
  'COUNSELLING',
  'UNIVERSITY_SHORTLISTING',
  'DOCUMENT_COLLECTION',
  'APPLICATION_READY',
  'APPLICATION_SUBMITTED',
  'UNIVERSITY_REVIEW',
  'CONDITIONAL_OFFER',
  'UNCONDITIONAL_OFFER',
  'STUDENT_DECISION_PENDING',
  'OFFER_ACCEPTED',
  'VISA_PREPARATION',
  'VISA_SUBMITTED',
  'VISA_DECISION',
  'PRE_DEPARTURE',
  'COMPLETED',
  'ON_HOLD',
  'REJECTED',
  'CANCELLED'
];

export function AdminApplicationsPage() {
  const addToast = useAppStore((s) => s.addToast);
  const queryClient = useQueryClient();
  const [confirmSubmission, setConfirmSubmission] = useState(false);
  const [taskAppId, setTaskAppId] = useState(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');

  const { data: applications = [], error } = useQuery({
    queryKey: ['admin-applications'],
    queryFn: adminCrmApi.listApplications,
    retry: false
  });

  const { data: stages = [] } = useQuery({
    queryKey: ['admin-workflow-stages'],
    queryFn: adminCrmApi.listWorkflowStages,
    retry: false
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) =>
      adminCrmApi.updateApplicationStatus(id, {
        status,
        confirm_university_submission:
          status === 'APPLICATION_SUBMITTED' ? confirmSubmission : undefined
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-applications'] });
      addToast({ title: 'Application status updated & student notified', type: 'success' });
    },
    onError: (err) => addToast({ title: 'Update failed', message: err.message, type: 'error' })
  });

  const taskMutation = useMutation({
    mutationFn: () =>
      adminCrmApi.createChecklistTask(taskAppId, {
        title: taskTitle,
        due_date: taskDueDate || undefined
      }),
    onSuccess: () => {
      setTaskTitle('');
      setTaskDueDate('');
      setTaskAppId(null);
      addToast({ title: 'Checklist task created', type: 'success' });
    },
    onError: (err) => addToast({ title: 'Failed', message: err.message, type: 'error' })
  });

  const overdueMutation = useMutation({
    mutationFn: adminCrmApi.notifyOverdueTasks,
    onSuccess: (res) =>
      addToast({
        title: 'Overdue Check Complete',
        message: `${res.data?.overdueCount || 0} overdue tasks found.`,
        type: 'info'
      })
  });

  if (error) return <ErrorState message={error.message} />;

  const stageOptions = stages.length > 0 ? stages.map((s) => s.code) : FALLBACK_STAGES;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">
            Application Workflow Management
          </h1>
          <p className="text-sm text-navy-muted">
            20-stage workflow with permanent status history, student notifications, and checklist
            tasks.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => overdueMutation.mutate()}>
          <Bell className="h-4 w-4" />
          Check Overdue Tasks
        </Button>
      </div>

      <label className="inline-flex items-center gap-2 rounded-xl border border-peach-border bg-peach-soft/45 px-3.5 py-2 text-xs font-medium text-navy cursor-pointer">
        <input
          type="checkbox"
          checked={confirmSubmission}
          onChange={(e) => setConfirmSubmission(e.target.checked)}
        />
        I confirm actual university submission has occurred (required for APPLICATION_SUBMITTED)
      </label>

      {taskAppId && (
        <Card tone="lavender" className="space-y-3">
          <p className="font-display text-sm font-bold text-navy">
            Add Checklist Task (App #{taskAppId})
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Task title"
            />
            <Input
              type="date"
              value={taskDueDate}
              onChange={(e) => setTaskDueDate(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="primary"
                disabled={!taskTitle.trim()}
                onClick={() => taskMutation.mutate()}
              >
                Save Task
              </Button>
              <Button size="sm" variant="outline" onClick={() => setTaskAppId(null)}>
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      )}

      {applications.length === 0 ? (
        <EmptyState
          title="No applications yet"
          description="Student applications will appear here."
        />
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <Card
              key={app.id}
              tone="white"
              className="flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="font-display font-bold text-navy">
                  {app.application_number} · {app.student_name}
                </p>
                <p className="text-xs text-navy-muted">
                  {app.course_title} at {app.university_name}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge tone="lavender">{app.current_status}</Badge>
                <Select
                  value={app.current_status}
                  onChange={(e) => statusMutation.mutate({ id: app.id, status: e.target.value })}
                  className="w-56"
                >
                  {stageOptions.map((code) => (
                    <option key={code} value={code}>
                      {code.replace(/_/g, ' ')}
                    </option>
                  ))}
                </Select>
                <Button size="sm" variant="outline" onClick={() => setTaskAppId(app.id)}>
                  <Plus className="h-3.5 w-3.5" /> Task
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
