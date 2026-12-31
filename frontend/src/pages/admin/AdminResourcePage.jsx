import { useQuery } from '@tanstack/react-query';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { adminCrmApi } from '../../services/adminCrmApi';
import { publicApi } from '../../services/publicApi';

const RESOURCE_LOADERS = {
  students: () => adminCrmApi.listStudents(),
  counsellors: () => adminCrmApi.listStaff(),
  appointments: () => adminCrmApi.listAppointments(),
  payments: () => adminCrmApi.listPayments(),
  refunds: () => adminCrmApi.listRefunds(),
  coupons: () => adminCrmApi.listCoupons(),
  blog: () => publicApi.getBlogs({ limit: 50 }).then((r) => r.data || []),
  testimonials: () => publicApi.getTestimonials(),
  banners: () => adminCrmApi.listBanners(),
  permissions: () => adminCrmApi.listPermissions().then((d) => d.roles || []),
  settings: () => adminCrmApi.listSettings(),
  auditLogs: () => adminCrmApi.listAuditLogs()
};

export function AdminResourcePage({ title, description, resourceKey }) {
  const {
    data = [],
    isLoading,
    error
  } = useQuery({
    queryKey: ['admin-resource', resourceKey],
    queryFn: RESOURCE_LOADERS[resourceKey] || (() => Promise.resolve([])),
    retry: false
  });

  if (error) return <ErrorState message={error.message} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">{title}</h1>
        {description && <p className="text-sm text-navy-muted">{description}</p>}
      </div>

      {isLoading ? (
        <p className="text-sm text-navy-muted">Loading {title.toLowerCase()}...</p>
      ) : !Array.isArray(data) || data.length === 0 ? (
        <EmptyState
          title={`No ${title.toLowerCase()} records yet`}
          description="Records stored in MySQL will appear here."
        />
      ) : (
        <div className="space-y-2.5">
          {data.map((row, idx) => (
            <Card
              key={row.id || row.setting_key || idx}
              tone="white"
              className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm"
            >
              <div className="space-y-0.5">
                <p className="font-display font-bold text-navy">
                  {row.full_name ||
                    row.title ||
                    row.name ||
                    row.code ||
                    row.action ||
                    row.setting_key ||
                    row.payment_reference ||
                    row.refund_reference ||
                    `Record #${row.id}`}
                </p>
                <p className="text-xs text-navy-muted">
                  {row.email ||
                    row.slug ||
                    row.entity_type ||
                    row.setting_value ||
                    row.guest_email ||
                    row.description ||
                    ''}
                </p>
              </div>
              {(row.status || row.placement || row.discount_type) && (
                <Badge tone="lavender">{row.status || row.placement || row.discount_type}</Badge>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
