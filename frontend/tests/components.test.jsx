import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Modal } from '../src/components/ui/Modal';
import { Dropdown } from '../src/components/ui/Dropdown';
import { EmptyState } from '../src/components/ui/EmptyState';
import { ErrorState } from '../src/components/ui/ErrorState';
import { ToastContainer } from '../src/components/ui/ToastContainer';
import { Breadcrumbs } from '../src/components/common/Breadcrumbs';
import { Pagination } from '../src/components/common/Pagination';
import { FormField, Input } from '../src/components/forms/FormControls';
import { CountryCard } from '../src/components/cards/CountryCard';
import { UniversityCard } from '../src/components/cards/UniversityCard';
import { CourseCard } from '../src/components/cards/CourseCard';
import { ServiceCard } from '../src/components/cards/ServiceCard';
import { TestimonialCard } from '../src/components/cards/TestimonialCard';
import { useAppStore } from '../src/store/useAppStore';

describe('Phase 05 Reusable UI & Domain Components', () => {
  it('renders Modal when open and triggers onClose', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen={true} onClose={onClose} title="Book Session">
        <p>Modal body</p>
      </Modal>
    );
    expect(screen.getByText('Book Session')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Close modal'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('toggles Dropdown menu and triggers item click', () => {
    const onSelect = vi.fn();
    render(<Dropdown label="Actions" items={[{ label: 'Edit', onClick: onSelect }]} />);
    fireEvent.click(screen.getByText('Actions'));
    fireEvent.click(screen.getByText('Edit'));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('renders EmptyState, ErrorState, Breadcrumbs, Pagination, and FormField', () => {
    const onRetry = vi.fn();
    const onPageChange = vi.fn();
    render(
      <MemoryRouter>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Countries' }]} />
        <EmptyState title="No items" description="Nothing yet" />
        <ErrorState title="Load error" message="Failed" onRetry={onRetry} />
        <Pagination page={1} totalPages={3} onPageChange={onPageChange} />
        <FormField label="Full Name" htmlFor="name" error="Required">
          <Input id="name" placeholder="Enter name" />
        </FormField>
      </MemoryRouter>
    );

    expect(screen.getByText('Countries')).toBeInTheDocument();
    expect(screen.getByText('No items')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Retry'));
    expect(onRetry).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByLabelText('Next page'));
    expect(onPageChange).toHaveBeenCalledWith(2);
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
  });

  it('renders Country, University, Course, Service, and Testimonial cards from props', () => {
    render(
      <>
        <CountryCard country={{ name: 'United Kingdom', iso_code: 'GB', region: 'Europe' }} />
        <UniversityCard university={{ name: 'University of Leeds', is_partner: true, qs_ranking: 82 }} />
        <CourseCard
          course={{
            title: 'MSc Data Science',
            degree_level: 'masters',
            duration_months: 12,
            tuition_fee_currency: 'GBP',
            tuition_fee_amount: '28000.00'
          }}
        />
        <ServiceCard
          service={{
            title: 'Free Discovery Call',
            price_amount: '0.00',
            duration_minutes: 30,
            deliverables: ['Profile review']
          }}
        />
        <TestimonialCard
          testimonial={{
            student_name: 'Riya Patel',
            quote: 'Smooth admission process.',
            rating: 5
          }}
        />
      </>
    );

    expect(screen.getByText('United Kingdom')).toBeInTheDocument();
    expect(screen.getByText('University of Leeds')).toBeInTheDocument();
    expect(screen.getByText('MSc Data Science')).toBeInTheDocument();
    expect(screen.getByText('Free Discovery Call')).toBeInTheDocument();
    expect(screen.getByText('Riya Patel')).toBeInTheDocument();
  });

  it('displays Zustand toast notifications in ToastContainer', () => {
    useAppStore.getState().addToast({ title: 'Saved', message: 'Changes stored', type: 'success', duration: 0 });
    render(<ToastContainer />);
    expect(screen.getByText('Saved')).toBeInTheDocument();
  });
});
