import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, FileUp } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { FormField, Select } from '../../components/forms/FormControls';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { studentApi } from '../../services/studentApi';
import { useAppStore } from '../../store/useAppStore';

export function StudentDocumentsPage() {
  const addToast = useAppStore((s) => s.addToast);
  const queryClient = useQueryClient();
  const [docType, setDocType] = useState('passport');
  const [expiryDate, setExpiryDate] = useState('');
  const [file, setFile] = useState(null);

  const { data: documents = [], error } = useQuery({
    queryKey: ['student-documents'],
    queryFn: studentApi.listDocuments,
    retry: false
  });

  const uploadMutation = useMutation({
    mutationFn: () => {
      const formData = new FormData();
      formData.append('document_type', docType);
      if (expiryDate) formData.append('expiry_date', expiryDate);
      formData.append('file', file);
      return studentApi.uploadDocument(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-documents'] });
      addToast({
        title: 'Uploaded',
        message: 'Document stored in private storage.',
        type: 'success'
      });
      setFile(null);
      setExpiryDate('');
    },
    onError: (err) => addToast({ title: 'Upload Failed', message: err.message, type: 'error' })
  });

  const handleDownload = async (id) => {
    try {
      const res = await studentApi.getDocumentDownloadUrl(id);
      addToast({
        title: 'Download Ready',
        message: `Signed access generated for ${res.fileName}`,
        type: 'success'
      });
    } catch (err) {
      addToast({ title: 'Access Denied', message: err.message, type: 'error' });
    }
  };

  if (error) return <ErrorState message={error.message} />;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-navy">My Documents</h1>

      <Card tone="lavender" className="space-y-4">
        <h2 className="font-display text-lg font-bold text-navy">Upload Private Document</h2>
        <p className="text-xs text-navy-muted">
          Allowed: PDF, JPG, PNG, WEBP up to 5 MB. Stored privately.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Document Type">
            <Select value={docType} onChange={(e) => setDocType(e.target.value)}>
              <option value="passport">Passport</option>
              <option value="transcript">Academic Transcripts</option>
              <option value="degree_certificate">Degree Certificates</option>
              <option value="english_test_score">Test Score Report (IELTS/PTE)</option>
              <option value="sop">Statement of Purpose (SOP)</option>
              <option value="lor">Letter of Recommendation (LOR)</option>
              <option value="other">Other Requested Document</option>
            </Select>
          </FormField>
          <FormField label="Expiry Date (Optional, e.g. Passport/IELTS)">
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full rounded-xl border border-navy/15 bg-white px-3.5 py-2 text-sm text-navy"
            />
          </FormField>
          <FormField label="Select File">
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-navy file:mr-3 file:rounded-xl file:border-0 file:bg-white file:px-4 file:py-2 file:text-xs file:font-semibold file:text-purple-accent"
            />
          </FormField>
        </div>
        <Button
          variant="primary"
          size="sm"
          disabled={!file || uploadMutation.isPending}
          onClick={() => uploadMutation.mutate()}
        >
          <FileUp className="h-4 w-4" />
          {uploadMutation.isPending ? 'Uploading...' : 'Upload Document'}
        </Button>
      </Card>

      {documents.length === 0 ? (
        <EmptyState
          title="No documents uploaded yet"
          description="Upload your passport, transcripts, and test reports above."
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
                <p className="font-display text-sm font-bold text-navy">{doc.file_name}</p>
                <p className="text-xs text-navy-muted">{doc.document_type.replace('_', ' ')}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <Badge tone={doc.verification_status === 'approved' ? 'mint' : 'lavender'}>
                  {doc.verification_status}
                </Badge>
                <Button size="sm" variant="outline" onClick={() => handleDownload(doc.id)}>
                  <Download className="h-4 w-4" />
                  Access
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
