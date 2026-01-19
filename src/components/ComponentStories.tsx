import React from 'react';
import {
  CopyPercentage,
  PizzaTrackerTimeline,
  TakedownButton,
} from './GuardianMonitorDashboard';
import { AlertCircle, Clock, FileText, Shield, CheckCircle } from 'lucide-react';

/**
 * Component Stories / Examples
 * Demonstrates all dashboard components in isolation
 */

export const CopyPercentageStories = () => (
  <div className="space-y-8 p-8 bg-gray-50">
    <div>
      <h2 className="text-2xl font-bold mb-4">Copy Percentage - 87% (CRITICAL)</h2>
      <CopyPercentage percentage={87} label="Deepfake Confidence" />
    </div>

    <div>
      <h2 className="text-2xl font-bold mb-4">Copy Percentage - 45% (MEDIUM)</h2>
      <CopyPercentage percentage={45} label="Content Match" />
    </div>

    <div>
      <h2 className="text-2xl font-bold mb-4">Copy Percentage - 15% (LOW)</h2>
      <CopyPercentage percentage={15} label="Similarity Score" />
    </div>

    <div>
      <h2 className="text-2xl font-bold mb-4">Copy Percentage - Edge Cases</h2>
      <div className="space-y-4">
        <CopyPercentage percentage={0} label="No Match" />
        <CopyPercentage percentage={100} label="Perfect Match" />
        <CopyPercentage percentage={150} label="Over 100 (clamped)" />
      </div>
    </div>
  </div>
);

export const TimelineStories = () => {
  const timelineEvents = [
    {
      id: 'event-1',
      status: 'completed' as const,
      title: 'Content Detected',
      description: 'Suspicious deepfake content identified and flagged',
      timestamp: 'Jan 19, 2026 - 2:30 PM',
      icon: <FileText className="w-6 h-6" />
    },
    {
      id: 'event-2',
      status: 'completed' as const,
      title: 'Platform Notified',
      description: 'Takedown notice sent to Twitter/X',
      timestamp: 'Jan 19, 2026 - 2:45 PM',
      icon: <FileText className="w-6 h-6" />
    },
    {
      id: 'event-3',
      status: 'in-progress' as const,
      title: 'Awaiting Response',
      description: 'Waiting for platform acknowledgment (72 hours)',
      timestamp: 'In Progress',
      icon: <Clock className="w-6 h-6" />
    },
    {
      id: 'event-4',
      status: 'pending' as const,
      title: 'Escalation to Google',
      description: 'Will escalate to Google Search Console if no response',
      timestamp: 'Pending',
      icon: <Shield className="w-6 h-6" />
    },
    {
      id: 'event-5',
      status: 'pending' as const,
      title: 'Content Removal',
      description: 'Content will be de-indexed from search results',
      timestamp: 'Pending',
      icon: <CheckCircle className="w-6 h-6" />
    }
  ];

  return (
    <div className="space-y-8 p-8 bg-gray-50">
      <div>
        <h2 className="text-2xl font-bold mb-4">Legal Process Timeline (Pizza Tracker)</h2>
        <PizzaTrackerTimeline events={timelineEvents} />
      </div>
    </div>
  );
};

export const TakedownButtonStories = () => (
  <div className="space-y-8 p-8 bg-gray-50">
    <div>
      <h2 className="text-2xl font-bold mb-4">Takedown Button - Ready State</h2>
      <TakedownButton trackerId="tracker-123" />
    </div>

    <div>
      <h2 className="text-2xl font-bold mb-4">Takedown Button - Loading State</h2>
      <TakedownButton trackerId="tracker-123" isLoading={true} />
    </div>

    <div>
      <h2 className="text-2xl font-bold mb-4">Error Handling Examples</h2>
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-red-900">Network Error</h4>
            <p className="text-sm text-red-700 mt-1">
              Failed to connect to the server. Please check your internet connection.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-700 font-medium">
            ✓ Takedown action initiated! Google has been notified.
          </p>
        </div>
      </div>
    </div>
  </div>
);

export const AllComponentsDemo = () => (
  <div className="space-y-12">
    <CopyPercentageStories />
    <TimelineStories />
    <TakedownButtonStories />
  </div>
);
