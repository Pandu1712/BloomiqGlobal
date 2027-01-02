import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from '../src/App.jsx';
import { publicApi } from '../src/services/publicApi.js';

describe('BloomIQ Global Public Website Baseline', () => {
  beforeEach(() => {
    vi.spyOn(publicApi, 'getHomeData').mockResolvedValue({
      banners: [],
      countries: [],
      universities: [],
      courses: [],
      services: [],
      testimonials: [],
      scholarships: [],
      settings: {}
    });
  });

  it('renders BloomIQ Global brand, hero, and all core home sections', async () => {
    render(<App />);
    expect(screen.getAllByText(/BloomIQ Global/i).length).toBeGreaterThan(0);
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Your global degree, planned with clarity and care/i
      })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/Popular Destinations/i)).toBeInTheDocument();
      expect(screen.getByText(/Featured Universities/i)).toBeInTheDocument();
      expect(screen.getByText(/Popular Courses/i)).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { level: 2, name: /How the process works/i })
      ).toBeInTheDocument();
      expect(screen.getByText(/Student Success Stories/i)).toBeInTheDocument();
    });
  });
});
