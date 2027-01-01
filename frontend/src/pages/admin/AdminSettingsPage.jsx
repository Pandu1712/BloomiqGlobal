import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/ErrorState';
import { adminCrmApi } from '../../services/adminCrmApi';
import { useAppStore } from '../../store/useAppStore';

const HOME_SECTION_TOGGLES = [
  {
    key: 'home.show_popular_destinations',
    label: 'Popular Destinations',
    description: 'Show featured study abroad countries on the public Home page.'
  },
  {
    key: 'home.show_featured_universities',
    label: 'Featured Universities',
    description: 'Show featured partner & global universities on the public Home page.'
  },
  {
    key: 'home.show_popular_courses',
    label: 'Popular Courses',
    description: 'Show published degree courses on the public Home page.'
  },
  {
    key: 'home.show_consultancy_services',
    label: 'Our Consultancy Services',
    description: 'Show consultancy packages & booking options on the public Home page.'
  },
  {
    key: 'home.show_success_stories',
    label: 'Student Success Stories',
    description: 'Show published student testimonials on the public Home page.'
  }
];

export function AdminSettingsPage() {
  const addToast = useAppStore((s) => s.addToast);
  const queryClient = useQueryClient();

  const {
    data: settings = [],
    isLoading,
    error
  } = useQuery({
    queryKey: ['admin-resource', 'settings'],
    queryFn: adminCrmApi.listSettings,
    retry: false
  });

  const toggleMutation = useMutation({
    mutationFn: ({ key, enabled }) =>
      adminCrmApi.upsertSetting({
        key,
        value: enabled ? 'true' : 'false',
        group: 'home',
        is_public: true
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-resource', 'settings'] });
      queryClient.invalidateQueries({ queryKey: ['public-home'] });
      addToast({ title: 'Home section visibility updated', type: 'success' });
    },
    onError: (err) => addToast({ title: 'Update failed', message: err.message, type: 'error' })
  });

  if (error) {
    return (
      <div className="space-y-4">
        <Breadcrumbs items={[{ label: 'Admin', to: '/admin' }, { label: 'Settings' }]} />
        <ErrorState message={error.message} />
      </div>
    );
  }

  const settingsMap = new Map(settings.map((s) => [s.setting_key, s.setting_value]));

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Admin', to: '/admin' }, { label: 'Settings' }]} />
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">Admin Settings</h1>
        <p className="text-sm text-navy-muted">
          Enable or disable public Home page sections and view platform configuration stored in
          MySQL.
        </p>
      </div>

      <Card tone="lavender" className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-navy">
            Home Page Section Visibility
          </h2>
          <p className="text-xs text-navy-muted">
            Control which sections appear on the public Home page. Changes apply immediately via
            MySQL.
          </p>
        </div>

        <div className="space-y-2.5">
          {HOME_SECTION_TOGGLES.map((item) => {
            const raw = settingsMap.get(item.key);
            const isEnabled = raw !== 'false';
            return (
              <div
                key={item.key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-lavender-border bg-white px-4 py-3"
              >
                <div>
                  <p className="font-display text-sm font-bold text-navy">{item.label}</p>
                  <p className="text-xs text-navy-muted">{item.description}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <Badge tone={isEnabled ? 'mint' : 'peach'}>
                    {isEnabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                  <Button
                    type="button"
                    size="sm"
                    variant={isEnabled ? 'outline' : 'primary'}
                    disabled={toggleMutation.isPending}
                    onClick={() => toggleMutation.mutate({ key: item.key, enabled: !isEnabled })}
                  >
                    {isEnabled ? 'Disable' : 'Enable'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="space-y-2.5">
        <h2 className="font-display text-base font-bold text-navy">All System Settings</h2>
        {isLoading ? (
          <p className="text-sm text-navy-muted">Loading settings...</p>
        ) : (
          settings.map((row) => (
            <Card
              key={row.setting_key}
              tone="white"
              className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm"
            >
              <div>
                <p className="font-display font-bold text-navy">{row.setting_key}</p>
                <p className="text-xs text-navy-muted">{row.setting_value}</p>
              </div>
              <Badge tone={row.is_public ? 'mint' : 'lavender'}>
                {row.is_public ? 'Public' : 'Private'}
              </Badge>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
