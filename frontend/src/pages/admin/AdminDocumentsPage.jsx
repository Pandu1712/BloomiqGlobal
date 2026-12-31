import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, History } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/forms/FormControls';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { adminCrmApi } from '../../services/adminCrmApi';
import { useAppStore } from '../../store/useAppStore';

export function AdminDocumentsPage() {
  const addToast = useAppStore((s) => s.addToast);
  const queryClient = useQueryClient();
  const [reasonInput, setReasonInput] = useState('');
  const [historyData, setHistoryData] = useState(null);

  const { data: documents = [], error } = useQuery({
    queryKey: ['admin-documents'],
    queryFn: adminCrmApi.listDocuments,
    retry: false
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, decision, comments }) =>
      adminCrmApi.reviewDocument(id, { decision, comments }),
    onSuccess: () => {
      setReasonInput('');
      queryClient.invalidateQueries({ queryKey: ['admin-documents'] });
      addToast({ title: 'Document review recorded', type: 'success' });
    },
    onError: (err) => addToast({ title: 'Review failed', message: err.message, type: 'error' })
  });

  const handlePreview = async (id) => {
    try {
      const res = await adminCrmApi.previewDocument(id);
      addToast({
        title: 'Preview Ready',
        message: `${res.fileName} signed URL generated.`,
        type: 'info'
      });
    } catch (err) {
      addToast({ title: 'Preview Failed', message: err.message, type: 'error' });
    }
  };

  const handleHistory = async (id) => {
    try {
      const data = await adminCrmApi.getDocumentVersions(id);
      setHistoryData(data);
    } catch (err) {
      addToast({ title: 'History Failed', message: err.message, type: 'error' });
    }
  };

  if (error) return <ErrorState message={error.message} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">
            Document Verification &amp; Versioning
          </h1>
          <p className="text-sm text-navy-muted">
            Preview, verify, request corrections, or reject with reason.
          </p>
        </div>
        <Input
          value={reasonInput}
          onChange={(e) => setReasonInput(e.target.value)}
          placeholder="Optional rejection / correction reason..."
          className="w-72"
        />
      </div>

      {documents.length === 0 ? (
        <EmptyState
          title="No documents uploaded"
          description="Student document uploads will appear here for review."
        />
      ) : (
        <div className="space-y-3">
          {documents.map((doc) => (
            <Card
              key={doc.id}
              tone="white"
              className="flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="font-display font-bold text-navy">{doc.file_name}</p>
                <p className="text-xs text-navy-muted">
                  {doc.student_name} · {doc.document_type}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={doc.verification_status === 'approved' ? 'mint' : 'lavender'}>
                  {doc.verification_status}
                </Badge>
                <Button size="sm" variant="outline" onClick={() => handlePreview(doc.id)}>
                  <Eye className="h-3.5 w-3.5" /> Preview
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleHistory(doc.id)}>
                  <History className="h-3.5 w-3.5" /> Versions
                </Button>
                <Button
                  size="sm"
                  variant="mint"
                  onClick={() =>
                    reviewMutation.mutate({
                      id: doc.id,
                      decision: 'approved',
                      comments: reasonInput || undefined
                    })
                  }
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    reviewMutation.mutate({
                      id: doc.id,
                      decision: 'reupload_required',
                      comments: reasonInput || 'Please reupload clearer copy'
                    })
                  }
                >
                  Request Correction
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    reviewMutation.mutate({
                      id: doc.id,
                      decision: 'rejected',
                      comments: reasonInput || 'Document rejected'
                    })
                  }
                >
                  Reject
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(historyData)}
        onClose={() => setHistoryData(null)}
        title="Document Version & Review History"
      >
        <div className="space-y-4 text-sm">
          <div>
            <p className="font-display font-bold text-navy mb-2">Versions</p>
            {historyData?.versions?.map((v) => (
              <div
                key={v.id}
                className="flex justify-between border-b border-navy/8 py-1.5 text-xs"
              >
                <span>
                  v{v.version_number} · {v.file_name}
                </span>
                <Badge tone="lavender">{v.verification_status}</Badge>
              </div>
            ))}
          </div>
          <div>
            <p className="font-display font-bold text-navy mb-2">Review History</p>
            {historyData?.reviews?.length ? (
              historyData.reviews.map((r) => (
                <div key={r.id} className="border-b border-navy/8 py-1.5 text-xs text-navy-muted">
                  <strong>{r.decision}</strong> by {r.reviewer_name}: {r.comments || 'No comments'}
                </div>
              ))
            ) : (
              <p className="text-xs text-navy-muted">No reviews recorded yet.</p>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
