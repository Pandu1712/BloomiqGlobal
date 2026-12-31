import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Bell, BookOpen, Calendar, CreditCard, FileText, Globe2 } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { EmptyState } from '../../components/ui/EmptyState';
import { studentApi } from '../../services/studentApi';

export function StudentDashboardPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: studentApi.getDashboard,
    retry: false
  });

  if (isLoading)
    return (
      <div className="grid gap-5 sm:grid-cols-2">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  if (error) {
    return (
      <ErrorState
        title="Sign in to view your Student Portal"
        message={error.message}
        onRetry={refetch}
      />
    );
  }

  const profile = data?.profile;
  const completionPct = profile?.profile_completion_pct || 0;
  const preferredCountries = Array.isArray(data?.preferences?.preferred_countries)
    ? data.preferences.preferred_countries
    : [];

  return (
    <div className="space-y-6">
      <Card
        tone="lavender"
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div className="space-y-1">
          <Badge tone="mint">{profile?.student_code || 'Student'}</Badge>
          <h1 className="font-display text-2xl font-bold text-navy">
            Welcome back, {profile?.full_name || 'Student'}
          </h1>
          <p className="text-sm text-navy-muted">
            Selected Destination:{' '}
            <strong>
              {preferredCountries.length > 0 ? preferredCountries.join(', ') : 'Not selected yet'}
            </strong>
          </p>
        </div>

        <div className="w-full sm:w-56 space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-navy">
            <span>Profile Completion</span>
            <span>{completionPct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-white overflow-hidden">
            <div
              className="h-full bg-purple-accent rounded-full"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <Link
            to="/student/profile"
            className="inline-block text-xs font-semibold text-purple-accent hover:underline"
          >
            Complete profile &rarr;
          </Link>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card tone="blue" className="space-y-1">
          <BookOpen className="h-5 w-5 text-purple-accent" />
          <p className="text-xs text-navy-muted">Active Applications</p>
          <p className="font-display text-2xl font-bold text-navy">
            {data?.applications?.length || 0}
          </p>
        </Card>
        <Card tone="mint" className="space-y-1">
          <Calendar className="h-5 w-5 text-purple-accent" />
          <p className="text-xs text-navy-muted">Upcoming Appointments</p>
          <p className="font-display text-2xl font-bold text-navy">
            {data?.appointments?.length || 0}
          </p>
        </Card>
        <Card tone="peach" className="space-y-1">
          <FileText className="h-5 w-5 text-purple-accent" />
          <p className="text-xs text-navy-muted">Pending Tasks / Docs</p>
          <p className="font-display text-2xl font-bold text-navy">
            {data?.pendingTasks?.length || 0}
          </p>
        </Card>
        <Card tone="white" className="space-y-1">
          <CreditCard className="h-5 w-5 text-purple-accent" />
          <p className="text-xs text-navy-muted">Recent Payments</p>
          <p className="font-display text-2xl font-bold text-navy">
            {data?.recentPayments?.length || 0}
          </p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card tone="white" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy">Application Progress</h2>
            <Link to="/student/applications">
              <Button variant="outline" size="sm">
                Manage
              </Button>
            </Link>
          </div>
          {data?.applications?.length > 0 ? (
            <div className="space-y-2.5">
              {data.applications.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between rounded-xl border border-navy/8 p-3 text-sm"
                >
                  <div>
                    <p className="font-display font-bold text-navy">{app.course_title}</p>
                    <p className="text-xs text-navy-muted">
                      {app.university_name} · {app.application_number}
                    </p>
                  </div>
                  <Badge tone="lavender">{app.current_status.replace('_', ' ')}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No applications yet"
              description="Create your first university application from the Applications tab."
            />
          )}
        </Card>

        <Card tone="white" className="space-y-4">
          <div className="flex items-center gap-2">
            <Globe2 className="h-5 w-5 text-purple-accent" />
            <h2 className="font-display text-lg font-bold text-navy">Preferred Universities</h2>
          </div>
          {data?.preferredUniversities?.length > 0 ? (
            <div className="space-y-2">
              {data.preferredUniversities.map((u) => (
                <Link
                  key={u.id}
                  to={`/universities/${u.slug}`}
                  className="block rounded-xl border border-navy/8 p-3 hover:bg-lavender-soft/40"
                >
                  <p className="font-display text-sm font-bold text-navy">{u.name}</p>
                  <p className="text-xs text-navy-muted">{u.country_name}</p>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No saved universities"
              description="Save favourite universities while browsing the catalogue."
            />
          )}
        </Card>
      </div>

      <Card tone="white" className="space-y-3">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-purple-accent" />
          <h2 className="font-display text-lg font-bold text-navy">Notifications</h2>
        </div>
        {data?.notifications?.length > 0 ? (
          <div className="space-y-2">
            {data.notifications.map((n) => (
              <div key={n.id} className="rounded-xl bg-cream-soft/70 p-3 text-sm">
                <p className="font-semibold text-navy">{n.title}</p>
                <p className="text-xs text-navy-muted">{n.message}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-navy-muted">No new notifications.</p>
        )}
      </Card>
    </div>
  );
}
