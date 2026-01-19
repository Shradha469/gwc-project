import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import {
  CopyPercentage,
  PizzaTrackerTimeline,
  TakedownButton,
} from '../GuardianMonitorDashboard';
import { FileText } from 'lucide-react';

/**
 * Unit Tests for Guardian Monitor Dashboard Components
 * Ensures all components work correctly and handle edge cases
 */

describe('CopyPercentage Component', () => {
  it('renders with default props', () => {
    render(<CopyPercentage percentage={87} />);
    expect(screen.getByText('87%')).toBeInTheDocument();
  });

  it('renders with custom label', () => {
    render(<CopyPercentage percentage={87} label="Custom Label" />);
    expect(screen.getByText('Custom Label')).toBeInTheDocument();
  });

  it('displays correct severity text for high percentage', () => {
    render(<CopyPercentage percentage={87} />);
    expect(screen.getByText(/CRITICAL - Likely Deepfake/i)).toBeInTheDocument();
  });

  it('displays correct severity text for medium percentage', () => {
    render(<CopyPercentage percentage={65} />);
    expect(screen.getByText(/HIGH - Probable Copy/i)).toBeInTheDocument();
  });

  it('displays correct severity text for low percentage', () => {
    render(<CopyPercentage percentage={25} />);
    expect(screen.getByText(/LOW - Minimal Match/i)).toBeInTheDocument();
  });

  it('clamps percentage to 0-100 range', () => {
    const { rerender } = render(<CopyPercentage percentage={150} />);
    expect(screen.getByText('100%')).toBeInTheDocument();

    rerender(<CopyPercentage percentage={-50} />);
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it('applies correct color class for high percentage', () => {
    const { container } = render(<CopyPercentage percentage={87} />);
    const progressBar = container.querySelector('[role="progressbar"]');
    expect(progressBar?.parentElement?.children[0]).toHaveClass('bg-red-500');
  });

  it('applies correct color class for low percentage', () => {
    const { container } = render(<CopyPercentage percentage={20} />);
    const progressBar = container.querySelector('[role="progressbar"]');
    expect(progressBar?.parentElement?.children[0]).toHaveClass('bg-green-500');
  });
});

describe('PizzaTrackerTimeline Component', () => {
  const mockEvents = [
    {
      id: 'event-1',
      status: 'completed' as const,
      title: 'Content Detected',
      description: 'Content was detected',
      timestamp: 'Jan 19, 2026 - 2:30 PM',
      icon: <FileText className="w-6 h-6" />
    },
    {
      id: 'event-2',
      status: 'in-progress' as const,
      title: 'Processing',
      description: 'Currently processing',
      timestamp: 'In Progress',
      icon: <FileText className="w-6 h-6" />
    },
    {
      id: 'event-3',
      status: 'pending' as const,
      title: 'Pending',
      description: 'Waiting to start',
      timestamp: 'Pending',
      icon: <FileText className="w-6 h-6" />
    }
  ];

  it('renders all timeline events', () => {
    render(<PizzaTrackerTimeline events={mockEvents} />);
    expect(screen.getByText('Content Detected')).toBeInTheDocument();
    expect(screen.getByText('Processing')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('renders correct status badges', () => {
    render(<PizzaTrackerTimeline events={mockEvents} />);
    expect(screen.getByText('✓ Done')).toBeInTheDocument();
    expect(screen.getByText('⟳ In Progress')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('renders timeline title', () => {
    render(<PizzaTrackerTimeline events={mockEvents} />);
    expect(screen.getByText('Legal Process Timeline')).toBeInTheDocument();
  });

  it('renders all event descriptions', () => {
    render(<PizzaTrackerTimeline events={mockEvents} />);
    expect(screen.getByText('Content was detected')).toBeInTheDocument();
    expect(screen.getByText('Currently processing')).toBeInTheDocument();
    expect(screen.getByText('Waiting to start')).toBeInTheDocument();
  });

  it('handles empty events array', () => {
    render(<PizzaTrackerTimeline events={[]} />);
    expect(screen.getByText('Legal Process Timeline')).toBeInTheDocument();
  });
});

describe('TakedownButton Component', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders with initial state', () => {
    render(<TakedownButton trackerId="tracker-123" />);
    expect(screen.getByText(/INITIATE TAKEDOWN/i)).toBeInTheDocument();
  });

  it('calls API on button click', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ escalationId: 'esc-123' })
    });

    render(<TakedownButton trackerId="tracker-123" />);
    const button = screen.getByRole('button', { name: /INITIATE TAKEDOWN/i });

    fireEvent.click(button);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/v1/guardian/escalation/manual',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ trackerId: 'tracker-123' })
        })
      );
    });
  });

  it('displays success message on successful API call', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ escalationId: 'esc-123' })
    });

    render(<TakedownButton trackerId="tracker-123" />);
    const button = screen.getByRole('button', { name: /INITIATE TAKEDOWN/i });

    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/Action Initiated/i)).toBeInTheDocument();
    });
  });

  it('displays error message on API failure', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    render(<TakedownButton trackerId="tracker-123" />);
    const button = screen.getByRole('button', { name: /INITIATE TAKEDOWN/i });

    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/Error/i)).toBeInTheDocument();
      expect(screen.getByText(/Network error/i)).toBeInTheDocument();
    });
  });

  it('disables button when loading', () => {
    render(<TakedownButton trackerId="tracker-123" isLoading={true} />);
    const button = screen.getByRole('button', { name: /Processing/i });
    expect(button).toBeDisabled();
  });

  it('calls onInitiate callback after successful action', async () => {
    const onInitiate = jest.fn();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ escalationId: 'esc-123' })
    });

    render(<TakedownButton trackerId="tracker-123" onInitiate={onInitiate} />);
    const button = screen.getByRole('button', { name: /INITIATE TAKEDOWN/i });

    fireEvent.click(button);

    await waitFor(() => {
      expect(onInitiate).toHaveBeenCalled();
    });
  });

  it('resets state after 5 seconds', async () => {
    jest.useFakeTimers();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ escalationId: 'esc-123' })
    });

    render(<TakedownButton trackerId="tracker-123" />);
    const button = screen.getByRole('button', { name: /INITIATE TAKEDOWN/i });

    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText(/Action Initiated/i)).toBeInTheDocument();
    });

    jest.advanceTimersByTime(5000);

    await waitFor(() => {
      expect(screen.getByText(/INITIATE TAKEDOWN/i)).toBeInTheDocument();
    });

    jest.useRealTimers();
  });

  it('uses correct trackerId in API call', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ escalationId: 'esc-123' })
    });

    render(<TakedownButton trackerId="custom-tracker-456" />);
    const button = screen.getByRole('button', { name: /INITIATE TAKEDOWN/i });

    fireEvent.click(button);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/v1/guardian/escalation/manual',
        expect.objectContaining({
          body: JSON.stringify({ trackerId: 'custom-tracker-456' })
        })
      );
    });
  });
});

describe('Accessibility Tests', () => {
  it('CopyPercentage has proper ARIA attributes', () => {
    const { container } = render(<CopyPercentage percentage={87} />);
    const progressBar = container.querySelector('[role="progressbar"]');
    expect(progressBar).toHaveAttribute('aria-valuenow', '87');
    expect(progressBar).toHaveAttribute('aria-valuemin', '0');
    expect(progressBar).toHaveAttribute('aria-valuemax', '100');
  });

  it('TakedownButton has proper ARIA label', () => {
    render(<TakedownButton trackerId="tracker-123" />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-label', 'Initiate takedown action');
  });
});

describe('Integration Tests', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('complete user flow: viewing and initiating takedown', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ escalationId: 'esc-123' })
    });

    const { container } = render(
      <>
        <CopyPercentage percentage={87} label="Deepfake Confidence" />
        <TakedownButton trackerId="tracker-123" />
      </>
    );

    // Check that percentage is displayed
    expect(screen.getByText('87%')).toBeInTheDocument();
    expect(screen.getByText(/CRITICAL - Likely Deepfake/i)).toBeInTheDocument();

    // Click takedown button
    const button = screen.getByRole('button', { name: /INITIATE TAKEDOWN/i });
    fireEvent.click(button);

    // Check success state
    await waitFor(() => {
      expect(screen.getByText(/Action Initiated/i)).toBeInTheDocument();
    });
  });
});
