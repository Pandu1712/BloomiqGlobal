import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Mail, MessageCircle, UserPlus } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/forms/FormControls';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { adminCrmApi } from '../../services/adminCrmApi';
import { useAppStore } from '../../store/useAppStore';

export function AdminLeadsPage() {
  const addToast = useAppStore((s) => s.addToast);
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [noteInput, setNoteInput] = useState('');

  const { data: leads = [], error } = useQuery({
    queryKey: ['admin-leads', statusFilter],
    queryFn: () => adminCrmApi.listLeads({ status: statusFilter || undefined }),
    retry: false
  });

  const { data: leadDetail } = useQuery({
    queryKey: ['admin-lead-detail', selectedLeadId],
    queryFn: () => adminCrmApi.getLeadDetail(selectedLeadId),
    enabled: Boolean(selectedLeadId)
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => adminCrmApi.updateLead(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-leads'] });
      queryClient.invalidateQueries({ queryKey: ['admin-lead-detail', selectedLeadId] });
      addToast({ title: 'Lead updated', type: 'success' });
    }
  });

  const addNoteMutation = useMutation({
    mutationFn: () =>
      adminCrmApi.addLeadActivity(selectedLeadId, { activity_type: 'note', summary: noteInput }),
    onSuccess: () => {
      setNoteInput('');
      queryClient.invalidateQueries({ queryKey: ['admin-lead-detail', selectedLeadId] });
      addToast({ title: 'Activity logged', type: 'success' });
    }
  });

  const convertMutation = useMutation({
    mutationFn: adminCrmApi.convertLead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-leads'] });
      queryClient.invalidateQueries({ queryKey: ['admin-lead-detail', selectedLeadId] });
      addToast({ title: 'Lead converted to student account', type: 'success' });
    },
    onError: (err) => addToast({ title: 'Conversion failed', message: err.message, type: 'error' })
  });

  if (error) return <ErrorState message={error.message} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Lead CRM</h1>
          <p className="text-sm text-navy-muted">
            Manage enquiries, assign counsellors, log notes, and convert leads.
          </p>
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-48"
        >
          <option value="">All Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="qualified">Qualified</option>
          <option value="consultation_booked">Consultation Booked</option>
          <option value="converted">Converted</option>
          <option value="lost">Lost</option>
        </Select>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-3">
          {leads.length === 0 ? (
            <EmptyState
              title="No leads found"
              description="Submitted enquiries and consultation bookings appear here."
            />
          ) : (
            leads.map((lead) => (
              <Card key={lead.id} tone="white" className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display font-bold text-navy">{lead.full_name}</p>
                    <p className="text-xs text-navy-muted">
                      {lead.email} · {lead.phone}
                    </p>
                    <p className="text-xs text-navy-muted">
                      {lead.source_name || 'Direct'} · {lead.preferred_country || 'Country TBD'}
                    </p>
                  </div>
                  <Badge tone={lead.status === 'converted' ? 'mint' : 'lavender'}>
                    {lead.status}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => setSelectedLeadId(lead.id)}>
                    Open CRM
                  </Button>
                  <a
                    href={`mailto:${lead.email}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-navy/15 px-3 py-1.5 text-xs font-medium text-navy hover:bg-cream-soft"
                  >
                    <Mail className="h-3.5 w-3.5" /> Email
                  </a>
                  <a
                    href={`https://wa.me/${String(lead.phone || '').replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-navy/15 px-3 py-1.5 text-xs font-medium text-navy hover:bg-cream-soft"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </a>
                </div>
              </Card>
            ))
          )}
        </div>

        <div className="lg:col-span-6">
          {leadDetail ? (
            <Card tone="lavender" className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-navy">
                    {leadDetail.full_name}
                  </h2>
                  <p className="text-xs text-navy-muted">{leadDetail.lead_code}</p>
                </div>
                {leadDetail.status !== 'converted' && (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => convertMutation.mutate(leadDetail.id)}
                  >
                    <UserPlus className="h-4 w-4" />
                    Convert to Student
                  </Button>
                )}
              </div>

              <Select
                value={leadDetail.status}
                onChange={(e) =>
                  updateStatusMutation.mutate({ id: leadDetail.id, status: e.target.value })
                }
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="qualified">Qualified</option>
                <option value="consultation_booked">Consultation Booked</option>
                <option value="converted">Converted</option>
                <option value="lost">Lost</option>
              </Select>

              <div className="flex gap-2">
                <Input
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add call/note summary..."
                />
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!noteInput.trim()}
                  onClick={() => addNoteMutation.mutate()}
                >
                  Log
                </Button>
              </div>

              <div className="space-y-2">
                <p className="font-display text-sm font-bold text-navy">Activity History</p>
                {leadDetail.activities?.map((a) => (
                  <div key={a.id} className="rounded-xl bg-white p-2.5 text-xs text-navy-muted">
                    <strong className="text-navy">{a.activity_type}:</strong> {a.summary}
                  </div>
                ))}
              </div>
            </Card>
          ) : (
            <EmptyState
              title="Select a lead"
              description="Click Open CRM on any lead to view activities, update status, or convert to a student."
            />
          )}
        </div>
      </div>
    </div>
  );
}
