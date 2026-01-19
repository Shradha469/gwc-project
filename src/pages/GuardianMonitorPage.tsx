import React, { useEffect, useState } from 'react';
import GuardianMonitorDashboard from '../components/GuardianMonitorDashboard';

/**
 * Guardian Monitor Page Component
 * This is the main page that renders the dashboard
 * Fetches data from the API and passes it to the dashboard
 */

interface TrackerData {
  id: string;
  similarity: number;
  status: string;
  platform: string;
  hoursSinceSent: number;
}

const GuardianMonitorPage: React.FC = () => {
  const [trackerData, setTrackerData] = useState<TrackerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch tracker data on component mount
  useEffect(() => {
    const fetchTrackerData = async (): Promise<void> => {
      try {
        setLoading(true);
        setError(null);

        // Fetch escalation pending records
        const response = await fetch('/api/v1/guardian/escalation-pending');

        if (!response.ok) {
          throw new Error(`Failed to fetch data: ${response.statusText}`);
        }

        const data = await response.json();

        // Use the first escalation pending record if available
        if (data.escalationPending && data.escalationPending.length > 0) {
          const record = data.escalationPending[0];
          setTrackerData({
            id: record.trackerId,
            similarity: Math.round(record.similarity * 100),
            status: record.status,
            platform: record.platform,
            hoursSinceSent: record.hoursSinceSent
          });
        } else {
          // Use mock data if no escalation pending
          setTrackerData({
            id: 'tracker-demo-123',
            similarity: 87,
            status: 'Sent',
            platform: 'twitter',
            hoursSinceSent: 48
          });
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
        setError(errorMessage);
        console.error('Error fetching tracker data:', err);

        // Use fallback data on error
        setTrackerData({
          id: 'tracker-demo-123',
          similarity: 87,
          status: 'Sent',
          platform: 'twitter',
          hoursSinceSent: 48
        });
      } finally {
        setLoading(false);
      }
    };

    fetchTrackerData();
  }, []);

  const handleActionInitiated = async (): Promise<void> => {
    console.log('Takedown action initiated!');
    // Could refresh data here if needed
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading Guardian Monitor...</p>
        </div>
      </div>
    );
  }

  if (error && !trackerData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-8 shadow-lg max-w-md w-full">
          <h2 className="text-xl font-bold text-red-600 mb-4">Connection Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <GuardianMonitorDashboard
      trackerId={trackerData?.id || 'tracker-123'}
      contentMatch={trackerData?.similarity || 87}
      onActionInitiated={handleActionInitiated}
    />
  );
};

export default GuardianMonitorPage;
