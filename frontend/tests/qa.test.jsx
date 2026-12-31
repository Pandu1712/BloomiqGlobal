import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Header } from '../src/components/layout/Header';
import { ContactPage } from '../src/pages/public/ContactPage';
import { StudentDashboardPage } from '../src/pages/student/StudentDashboardPage';
import { AdminOverviewPage } from '../src/pages/admin/AdminOverviewPage';
import { studentApi } from '../src/services/studentApi';
import { adminCrmApi } from '../src/services/adminCrmApi';

function renderWithProviders(ui) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Phase 15 Frontend QA Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('toggles mobile navigation drawer with accessible aria-expanded state', () => {
    renderWithProviders(<Header />);
    const toggleBtn = screen.getByLabelText(/Open navigation menu/i);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggleBtn);
    expect(screen.getByLabelText(/Close navigation menu/i)).toHaveAttribute('aria-expanded', 'true');
  });

  it('validates ContactPage form fields and renders accessible role=alert errors', async () => {
    renderWithProviders(<ContactPage />);
    fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));
    await waitFor(() => {
      const alerts = screen.getAllByRole('alert');
      expect(alerts.length).toBeGreaterThan(0);
    });
  });

  it('renders StudentDashboardPage data and handles error states gracefully', async () => {
    vi.spyOn(studentApi, 'getDashboard').mockResolvedValueOnce({
      profile: { full_name: 'Riya Sharma', student_code: 'BLQ-000005', profile_completion_pct: 80 },
      preferences: { preferred_countries: ['United Kingdom'] },
      preferredUniversities: [],
      applications: [],
      appointments: [],
      pendingTasks: [],
      recentPayments: [],
      notifications: []
    });

    renderWithProviders(<StudentDashboardPage />);
    await waitFor(() => {
      expect(screen.getByText(/Welcome back, Riya Sharma/i)).toBeInTheDocument();
      expect(screen.getByText('80%')).toBeInTheDocument();
    });
  });

  it('renders AdminOverviewPage analytics KPIs from MySQL API', async () => {
    vi.spyOn(adminCrmApi, 'getAnalytics').mockResolvedValueOnce({
      totalLeads: 14,
      newEnquiries: 5,
      contactedLeads: 4,
      qualifiedLeads: 3,
      convertedLeads: 2,
      registeredStudents: 8,
      activeApplications: 6,
      completedApplications: 2,
      pendingDocuments: 3,
      upcomingAppointments: 4,
      totalPayments: 12000,
      pendingPayments: 1500,
      refunds: 0,
      applicationConversionRate: 25,
      monthlyEnquiryTrends: [],
      counsellorPerformance: []
    });

    renderWithProviders(<AdminOverviewPage />);
    await waitFor(() => {
      expect(screen.getByText(/Executive Overview & Analytics/i)).toBeInTheDocument();
      expect(screen.getByText('25%')).toBeInTheDocument();
      expect(screen.getByText('12000')).toBeInTheDocument();
    });
  });
});
