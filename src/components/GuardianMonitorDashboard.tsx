import React, { useState, useCallback } from 'react';
import { AlertCircle, CheckCircle, Clock, FileText, Shield } from 'lucide-react';

/**
 * Copy Percentage Progress Bar Component
 * Displays visual representation of content match percentage
 */
interface CopyPercentageProps {
  percentage: number;
  label?: string;
}

const CopyPercentage: React.FC<CopyPercentageProps> = ({ 
  percentage = 87, 
  label = 'Content Match' 
}) => {
  // Determine color based on severity
  const getColor = (percent: number): string => {
    if (percent >= 80) return 'bg-red-500';
    if (percent >= 60) return 'bg-orange-500';
    if (percent >= 40) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getSeverityText = (percent: number): string => {
    if (percent >= 80) return 'CRITICAL - Likely Deepfake';
    if (percent >= 60) return 'HIGH - Probable Copy';
    if (percent >= 40) return 'MEDIUM - Possible Match';
    return 'LOW - Minimal Match';
  };

  const clampedPercentage = Math.min(Math.max(percentage, 0), 100);

  return (
    <div className="w-full bg-white rounded-lg p-6 shadow-md border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-800">{label}</h3>
        <span className="text-3xl font-bold text-gray-900">{clampedPercentage}%</span>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden mb-3">
        <div
          className={`h-full ${getColor(clampedPercentage)} transition-all duration-500 ease-out`}
          style={{ width: `${clampedPercentage}%` }}
          role="progressbar"
          aria-valuenow={clampedPercentage}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>

      {/* Severity Text */}
      <p className="text-sm font-medium text-gray-600">
        {getSeverityText(clampedPercentage)}
      </p>
    </div>
  );
};

/**
 * Timeline Event Interface
 */
interface TimelineEvent {
  id: string;
  status: 'completed' | 'in-progress' | 'pending';
  title: string;
  description: string;
  timestamp: string;
  icon: React.ReactNode;
}

/**
 * Pizza Tracker Timeline Component
 * Shows the legal process timeline (Pizza Tracker style)
 */
interface PizzaTrackerTimelineProps {
  events: TimelineEvent[];
}

const PizzaTrackerTimeline: React.FC<PizzaTrackerTimelineProps> = ({ events }) => {
  const getStatusColor = (status: 'completed' | 'in-progress' | 'pending'): string => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 border-green-500';
      case 'in-progress':
        return 'bg-blue-100 border-blue-500 animate-pulse';
      case 'pending':
        return 'bg-gray-100 border-gray-400';
      default:
        return 'bg-gray-100 border-gray-400';
    }
  };

  const getIconColor = (status: 'completed' | 'in-progress' | 'pending'): string => {
    switch (status) {
      case 'completed':
        return 'text-green-600';
      case 'in-progress':
        return 'text-blue-600';
      case 'pending':
        return 'text-gray-400';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className="w-full bg-white rounded-lg p-6 shadow-md border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-6">Legal Process Timeline</h3>

      <div className="space-y-4">
        {events.map((event, index) => (
          <div key={event.id} className="flex gap-4">
            {/* Timeline Dot */}
            <div className="flex flex-col items-center">
              <div
                className={`w-12 h-12 rounded-full border-2 flex items-center justify-center ${getStatusColor(
                  event.status
                )}`}
              >
                <span className={getIconColor(event.status)}>{event.icon}</span>
              </div>

              {/* Connecting Line */}
              {index < events.length - 1 && (
                <div className="w-1 h-12 bg-gradient-to-b from-gray-300 to-gray-200 my-1" />
              )}
            </div>

            {/* Event Content */}
            <div className="flex-1 pt-2">
              <h4 className="font-semibold text-gray-800">{event.title}</h4>
              <p className="text-sm text-gray-600 mt-1">{event.description}</p>
              <p className="text-xs text-gray-500 mt-2">{event.timestamp}</p>
            </div>

            {/* Status Badge */}
            <div className="pt-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  event.status === 'completed'
                    ? 'bg-green-100 text-green-800'
                    : event.status === 'in-progress'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {event.status === 'completed'
                  ? '✓ Done'
                  : event.status === 'in-progress'
                  ? '⟳ In Progress'
                  : 'Pending'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Takedown Action Button Component
 * Changes state when clicked to show "Action Initiated"
 */
interface TakedownButtonProps {
  onInitiate?: () => Promise<void>;
  isLoading?: boolean;
  trackerId?: string;
}

const TakedownButton: React.FC<TakedownButtonProps> = ({
  onInitiate,
  isLoading = false,
  trackerId = 'tracker-123'
}) => {
  const [actionInitiated, setActionInitiated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleTakedown = useCallback(async () => {
    try {
      setError(null);
      setSuccessMessage(null);

      // Call the API to initiate escalation
      const response = await fetch('/api/v1/guardian/escalation/manual', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ trackerId })
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json();

      // Update state
      setActionInitiated(true);
      setSuccessMessage('✓ Takedown action initiated! Google has been notified.');

      // Custom callback if provided
      if (onInitiate) {
        await onInitiate();
      }

      // Auto-reset after 5 seconds
      setTimeout(() => {
        setActionInitiated(false);
        setSuccessMessage(null);
      }, 5000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      console.error('Takedown error:', err);
    }
  }, [trackerId, onInitiate]);

  if (actionInitiated) {
    return (
      <div className="w-full bg-white rounded-lg p-6 shadow-md border border-green-200">
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-green-800">Action Initiated ✓</h3>
            <p className="text-sm text-green-700 mt-1">
              Your takedown request has been submitted to Google Search Console. You'll receive
              updates in your dashboard.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-3">
      <button
        onClick={handleTakedown}
        disabled={isLoading}
        className={`w-full py-4 px-6 rounded-lg font-bold text-lg transition-all duration-300 flex items-center justify-center gap-3 ${
          isLoading
            ? 'bg-gray-400 cursor-not-allowed text-white'
            : 'bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-1'
        }`}
        aria-label="Initiate takedown action"
      >
        <Shield className="w-6 h-6" />
        {isLoading ? 'Processing...' : '⚡ INITIATE TAKEDOWN'}
      </button>

      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-red-900">Error</h4>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-700 font-medium">{successMessage}</p>
        </div>
      )}
    </div>
  );
};

/**
 * Main Guardian Monitor Dashboard Component
 * Combines all sub-components into a complete interface
 */
interface DashboardProps {
  trackerId?: string;
  contentMatch?: number;
  onActionInitiated?: () => Promise<void>;
}

const GuardianMonitorDashboard: React.FC<DashboardProps> = ({
  trackerId = 'tracker-123',
  contentMatch = 87,
  onActionInitiated
}) => {
  // Sample timeline events
  const timelineEvents: TimelineEvent[] = [
    {
      id: 'event-1',
      status: 'completed',
      title: 'Content Detected',
      description: 'Suspicious deepfake content identified and flagged',
      timestamp: 'Jan 19, 2026 - 2:30 PM',
      icon: <FileText className="w-6 h-6" />
    },
    {
      id: 'event-2',
      status: 'completed',
      title: 'Platform Notified',
      description: 'Takedown notice sent to Twitter/X',
      timestamp: 'Jan 19, 2026 - 2:45 PM',
      icon: <FileText className="w-6 h-6" />
    },
    {
      id: 'event-3',
      status: 'in-progress',
      title: 'Awaiting Response',
      description: 'Waiting for platform acknowledgment (72 hours)',
      timestamp: 'In Progress',
      icon: <Clock className="w-6 h-6" />
    },
    {
      id: 'event-4',
      status: 'pending',
      title: 'Escalation to Google',
      description: 'Will escalate to Google Search Console if no response',
      timestamp: 'Pending',
      icon: <Shield className="w-6 h-6" />
    },
    {
      id: 'event-5',
      status: 'pending',
      title: 'Content Removal',
      description: 'Content will be de-indexed from search results',
      timestamp: 'Pending',
      icon: <CheckCircle className="w-6 h-6" />
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Guardian Monitor</h1>
          <p className="text-lg text-gray-600">
            Track, Monitor, and Takedown Deepfake Content
          </p>
          <p className="text-sm text-gray-500 mt-2">Tracker ID: {trackerId}</p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Left Column - Copy Percentage */}
          <div className="lg:col-span-1">
            <CopyPercentage percentage={contentMatch} label="Deepfake Confidence" />
          </div>

          {/* Right Column - Info Cards */}
          <div className="lg:col-span-2 space-y-4">
            {/* Platform Info Card */}
            <div className="bg-white rounded-lg p-6 shadow-md border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Content Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Platform</p>
                  <p className="text-lg font-semibold text-gray-900">Twitter/X</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <span className="inline-block px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 text-sm font-semibold">
                    Under Review
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Time Since Posted</p>
                  <p className="text-lg font-semibold text-gray-900">48 hours</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Similarity Score</p>
                  <p className="text-lg font-semibold text-gray-900">{contentMatch}%</p>
                </div>
              </div>
            </div>

            {/* Algorithm Info Card */}
            <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-2">MinHash Algorithm</h4>
              <p className="text-sm text-blue-800">
                Content analyzed using 128-bit fingerprinting for accurate similarity detection.
                99% accuracy rate.
              </p>
            </div>
          </div>
        </div>

        {/* Timeline Section */}
        <div className="mb-8">
          <PizzaTrackerTimeline events={timelineEvents} />
        </div>

        {/* Takedown Action Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Escalation Actions</h2>
          <TakedownButton
            trackerId={trackerId}
            onInitiate={onActionInitiated}
          />
        </div>

        {/* Additional Info */}
        <div className="bg-white rounded-lg p-6 shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">What Happens Next?</h3>
          <ul className="space-y-3 text-gray-700">
            <li className="flex gap-3">
              <span className="text-green-600 font-bold">1.</span>
              <span>
                <strong>Immediate:</strong> Google Search Console receives your de-indexing request
              </span>
            </li>
            <li className="flex gap-3">
              <span className="text-green-600 font-bold">2.</span>
              <span>
                <strong>24-48 hours:</strong> Google processes the request and removes from search
              </span>
            </li>
            <li className="flex gap-3">
              <span className="text-green-600 font-bold">3.</span>
              <span>
                <strong>Confirmed:</strong> You'll receive notification when content is de-indexed
              </span>
            </li>
            <li className="flex gap-3">
              <span className="text-green-600 font-bold">4.</span>
              <span>
                <strong>Follow-up:</strong> Continue monitoring for reposted content automatically
              </span>
            </li>
          </ul>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-600">
          <p>
            Need help? Contact support or check{' '}
            <a href="#" className="text-blue-600 hover:underline">
              our documentation
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default GuardianMonitorDashboard;
export { CopyPercentage, PizzaTrackerTimeline, TakedownButton };
