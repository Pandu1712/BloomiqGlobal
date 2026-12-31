import { useQuery } from '@tanstack/react-query';
import { Card } from '../../components/ui/Card';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { adminCrmApi } from '../../services/adminCrmApi';

export function AdminOverviewPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: adminCrmApi.getAnalytics,
    retry: false
  });

  if (isLoading)
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  if (error)
    return (
      <ErrorState title="Admin Analytics Unavailable" message={error.message} onRetry={refetch} />
    );

  const kpis = [
    { label: 'Total Leads', value: data.totalLeads, tone: 'lavender' },
    { label: 'New Enquiries', value: data.newEnquiries, tone: 'blue' },
    { label: 'Contacted Leads', value: data.contactedLeads, tone: 'white' },
    { label: 'Qualified Leads', value: data.qualifiedLeads, tone: 'mint' },
    { label: 'Converted Leads', value: data.convertedLeads, tone: 'mint' },
    { label: 'Registered Students', value: data.registeredStudents, tone: 'lavender' },
    { label: 'Active Applications', value: data.activeApplications, tone: 'blue' },
    { label: 'Completed Applications', value: data.completedApplications, tone: 'mint' },
    { label: 'Pending Documents', value: data.pendingDocuments, tone: 'peach' },
    { label: 'Upcoming Appointments', value: data.upcomingAppointments, tone: 'white' },
    { label: 'Total Payments (INR)', value: data.totalPayments, tone: 'mint' },
    { label: 'Pending Payments (INR)', value: data.pendingPayments, tone: 'peach' },
    { label: 'Refunds (INR)', value: data.refunds, tone: 'white' },
    { label: 'App Conversion Rate', value: `${data.applicationConversionRate}%`, tone: 'lavender' }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">
          Executive Overview &amp; Analytics
        </h1>
        <p className="text-sm text-navy-muted">
          Live metrics queried directly from Hostinger MySQL.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item) => (
          <Card key={item.label} tone={item.tone} className="space-y-1 p-5">
            <p className="text-xs font-medium text-navy-muted">{item.label}</p>
            <p className="font-display text-2xl font-bold text-navy">{item.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card tone="white" className="space-y-3">
          <h2 className="font-display text-lg font-bold text-navy">Monthly Enquiry Trends</h2>
          {data.monthlyEnquiryTrends?.length > 0 ? (
            <div className="space-y-2">
              {data.monthlyEnquiryTrends.map((row) => (
                <div
                  key={row.month}
                  className="flex justify-between rounded-xl bg-cream-soft px-3.5 py-2 text-sm"
                >
                  <span className="font-medium text-navy">{row.month}</span>
                  <span className="font-bold text-purple-accent">{row.count} leads</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-navy-muted">No monthly enquiry records yet.</p>
          )}
        </Card>

        <Card tone="white" className="space-y-3">
          <h2 className="font-display text-lg font-bold text-navy">Counsellor Performance</h2>
          {data.counsellorPerformance?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-navy/10 text-navy-muted">
                    <th className="py-2">Counsellor</th>
                    <th className="py-2">Leads</th>
                    <th className="py-2">Converted</th>
                    <th className="py-2">Apps</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/8">
                  {data.counsellorPerformance.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2 font-medium text-navy">{c.full_name}</td>
                      <td className="py-2">{c.assignedLeads}</td>
                      <td className="py-2">{c.convertedLeads}</td>
                      <td className="py-2">{c.assignedApplications}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-navy-muted">No counsellor assignment data yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
