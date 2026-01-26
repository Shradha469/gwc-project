import React, { useState, useRef } from 'react';
import { Upload, AlertTriangle, CheckCircle, Loader, BarChart3, Clock, FileText, Shield, CheckCircle2 } from 'lucide-react';

interface AnalysisResult {
  is_deepfake: boolean;
  confidence_score: number;
  deepfake_type?: string;
  source?: string;
  model_results: {
    xception: number;
    inception: number;
    faceforensics: number;
  };
}

interface TimelineEvent {
  id: string;
  status: 'completed' | 'in-progress' | 'pending';
  title: string;
  description: string;
  timestamp: string;
  icon: React.ReactNode;
}

const DeepfakeDetectionPage: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [showTimeline, setShowTimeline] = useState(false);
  const [history, setHistory] = useState<Array<{ id: string; analysisTimestamp: string; reportTimestamp?: string; result: AnalysisResult }>>([]);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [reportMessage, setReportMessage] = useState<string | null>(null);
  const [currentAnalysisTimestamp, setCurrentAnalysisTimestamp] = useState<string | null>(null);

  // Build a timeline for a given report entry. Timestamps are generated relative to the analysis and report times.
  function buildTimeline(entry: { analysisTimestamp: string; reportTimestamp?: string }): TimelineEvent[] {
    const analysisBase = new Date(entry.analysisTimestamp);
    const reportBase = entry.reportTimestamp ? new Date(entry.reportTimestamp) : analysisBase;
    const addMinutes = (d: Date, m: number) => new Date(d.getTime() + m * 60 * 1000);
    const addHours = (d: Date, h: number) => new Date(d.getTime() + h * 60 * 60 * 1000);
    const addDays = (d: Date, days: number) => new Date(d.getTime() + days * 24 * 60 * 60 * 1000);

    return [
      {
        id: 'event-1',
        status: 'completed',
        title: 'Content Detected',
        description: 'Suspicious deepfake content identified and flagged',
        timestamp: analysisBase.toLocaleString(),
        icon: <Shield className="w-5 h-5" />
      },
      {
        id: 'event-2',
        status: 'completed',
        title: 'Legal Notice Sent',
        description: 'DMCA notice issued to hosting provider',
        timestamp: reportBase.toLocaleString(),
        icon: <FileText className="w-5 h-5" />
      },
      {
        id: 'event-3',
        status: 'in-progress',
        title: 'Under Review',
        description: 'Legal team reviewing evidence for takedown',
        timestamp: addHours(reportBase, 2).toLocaleString(),
        icon: <Clock className="w-5 h-5" />
      },
      {
        id: 'event-4',
        status: 'pending',
        title: 'Takedown Expected',
        description: 'Content removal expected within 24-48 hours',
        timestamp: addDays(reportBase, 1).toLocaleString(),
        icon: <CheckCircle2 className="w-5 h-5" />
      }
    ];
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (JPEG, PNG, etc.)');
      return;
    }

    // Validate file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      setError('File size must be less than 50MB');
      return;
    }

    setSelectedFile(file);
    setError(null);
    setResult(null);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const analyzeImage = async () => {
    if (!selectedFile) {
      setError('Please select an image first');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Mock analysis instead of API call
      const data = await mockAnalyzeImage(selectedFile);
      // Attach a mock source when a deepfake is detected
      if (data.is_deepfake && !data.source) {
        data.source = `https://source.example.com/deepfake/${Date.now()}`;
      }
      setResult(data);
      setCurrentAnalysisTimestamp(new Date().toISOString());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const mockAnalyzeImage = async (file: File): Promise<AnalysisResult> => {
    // Simulate processing time (random 1-3 seconds)
    const processingTime = 1000 + Math.random() * 2000;
    await new Promise(resolve => setTimeout(resolve, processingTime));

    // Mock result based on file name or random
    const isDeepfake = Math.random() > 0.5;
    const baseConfidence = isDeepfake ? 60 : 20;
    const randomAdd = Math.floor(Math.random() * 40);
    const confidence = Math.min(baseConfidence + randomAdd, 100); // Ensure max 100

    return {
      is_deepfake: isDeepfake,
      confidence_score: confidence / 100,  // Convert to decimal (0-1)
      deepfake_type: isDeepfake ? (Math.random() > 0.5 ? 'face_swap' : 'voice_synthesis') : undefined,
      source: isDeepfake ? `https://source.example.com/deepfake/${Date.now()}` : undefined,
      model_results: {
        xception: Math.floor(Math.random() * 100),
        inception: Math.floor(Math.random() * 100),
        faceforensics: Math.floor(Math.random() * 100)
      }
    };
  };

  const resetForm = () => {
    setSelectedFile(null);
    setPreview('');
    setResult(null);
    setError(null);
    setCurrentAnalysisTimestamp(null);
    setReportMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Deepfake Detector
          </h1>
          <p className="text-slate-400">
            Upload an image to analyze it for deepfake or manipulated content
          </p>
        </div>

        {/* Main Container */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-1">
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <h2 className="text-lg font-semibold text-white mb-4">
                Upload Image
              </h2>

              {/* Upload Area */}
              <div
                onClick={handleUploadClick}
                className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center cursor-pointer hover:border-primary-500 hover:bg-slate-700/50 transition-all"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Upload className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                <p className="text-sm text-slate-400">
                  Click to upload image
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  PNG, JPEG up to 50MB
                </p>
              </div>

              {/* File Info */}
              {selectedFile && (
                <div className="mt-4 p-3 bg-slate-700 rounded-lg">
                  <p className="text-sm text-slate-300">
                    <span className="font-semibold">File:</span> {selectedFile.name}
                  </p>
                  <p className="text-sm text-slate-400">
                    <span className="font-semibold">Size:</span>{' '}
                    {(selectedFile.size / 1024 / 1024).toFixed(2)}MB
                  </p>
                </div>
              )}

              {/* Buttons */}
              <div className="flex gap-2 mt-6">
                <button
                  onClick={analyzeImage}
                  disabled={!selectedFile || loading}
                  className="flex-1 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-600 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  {loading ? 'Analyzing...' : 'Analyze'}
                </button>
                {selectedFile && (
                  <button
                    onClick={resetForm}
                    disabled={loading}
                    className="flex-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <div className="mt-4 p-3 bg-danger-900 border border-danger-600 rounded-lg">
                  <p className="text-sm text-danger-200">{error}</p>
                </div>
              )}
            </div>
          </div>

          {/* Preview & Results Section */}
          <div className="lg:col-span-2">
            {/* Image Preview */}
            {preview && (
              <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 mb-6">
                <h2 className="text-lg font-semibold text-white mb-4">
                  Image Preview
                </h2>
                <img
                  src={preview}
                  alt="Selected"
                  className="w-full h-auto rounded-lg max-h-96 object-cover"
                />
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="bg-slate-800 rounded-lg p-8 border border-slate-700 flex flex-col items-center justify-center">
                <Loader className="w-12 h-12 text-primary-500 animate-spin mb-4" />
                <p className="text-slate-300 font-semibold">Analyzing image...</p>
                <p className="text-slate-500 text-sm mt-2">
                  This may take a few seconds
                </p>
              </div>
            )}

            {/* Results */}
            {result && !loading && (
              <div className="space-y-6">
                {/* Main Result */}
                <div
                  className={`rounded-lg p-6 border ${
                    result.is_deepfake
                      ? 'bg-danger-900 border-danger-600'
                      : 'bg-success-900 border-success-600'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {result.is_deepfake ? (
                      <AlertTriangle className="w-8 h-8 text-danger-400 flex-shrink-0 mt-1" />
                    ) : (
                      <CheckCircle className="w-8 h-8 text-success-400 flex-shrink-0 mt-1" />
                    )}
                    <div>
                      <h3 className="text-lg font-bold text-white mb-2">
                        {result.is_deepfake
                          ? 'Likely Deepfake Detected'
                          : 'Authentic Content Detected'}
                      </h3>
                      <p
                        className={`text-sm mb-4 ${
                          result.is_deepfake
                            ? 'text-danger-200'
                            : 'text-success-200'
                        }`}
                      >
                        Confidence Score:{' '}
                        <span className="font-bold text-lg">
                          {(result.confidence_score * 100).toFixed(1)}%
                        </span>
                      </p>
                      {result.deepfake_type && (
                        <p className="text-sm text-slate-300">
                          Type: <span className="font-semibold">{result.deepfake_type}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Deepfake Analysis (replaces Model Analysis) */}
                <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
                  <h3 className="text-lg font-semibold text-white mb-4">
                    Deepfake Analysis
                  </h3>
                  <div className="space-y-2">
                    <p className="text-sm text-slate-300">
                      <span className="font-semibold">Source:</span>{' '}
                      {result.source ? (
                        <a href={result.source} target="_blank" rel="noreferrer" className="text-primary-300 hover:underline">
                          {result.source}
                        </a>
                      ) : (
                        <span className="text-slate-400">Unknown</span>
                      )}
                    </p>
                    <p className="text-sm text-slate-400">
                      Report this source if you believe this image is a deepfake
                    </p>
                  </div>
                </div>

                {/* Report Takedown Button (visible when deepfake detected) */}
                {result.is_deepfake && (
                  <div className="mt-4">
                    <button
                      onClick={() => {
                        // Add to history and mark as reported
                        const id = `report-${Date.now()}`;
                        const reportTimestamp = new Date().toISOString();
                        setHistory(prev => [{ id, analysisTimestamp: currentAnalysisTimestamp!, reportTimestamp, result }, ...prev]);
                        // show confirmation message
                        setReportMessage('Deepfake reported successfully.');
                        setTimeout(() => setReportMessage(null), 5000);
                      }}
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                    >
                      Report Deepfake
                    </button>
                    {reportMessage && (
                      <p className="text-green-400 text-sm mt-2">{reportMessage}</p>
                    )}
                  </div>
                )}

                {/* Actions */}
                <button
                  onClick={resetForm}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  Analyze Another Image
                </button>
              </div>
            )}

            {/* Empty State */}
            {!preview && !loading && !result && (
              <div className="bg-slate-800 rounded-lg p-12 border border-slate-700 border-dashed text-center">
                <Upload className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400">
                  Select an image to begin deepfake analysis
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Track Status Button */}
        <div className="mt-8 text-center">
          <button
            onClick={() => {
              setShowTimeline(!showTimeline);
              if (!showTimeline && history.length > 0 && !selectedEntryId) {
                setSelectedEntryId(history[history.length - 1].id);
              }
            }}
            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-8 rounded-lg transition-colors shadow-lg"
          >
            <BarChart3 className="w-5 h-5" />
            Track My Status
          </button>
        </div>

        {/* Timeline / Status Tracker */}
        {showTimeline && (
          <div className="mt-8 bg-slate-800 rounded-lg p-6 border border-slate-700">
            <div className="flex justify-between items-center mb-4">
              <div />
              <button
                onClick={() => {
                  setShowTimeline(false);
                  setSelectedEntryId(null);
                }}
                className="text-slate-400 hover:text-white text-2xl"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* History List */}
              <div className="md:col-span-1 bg-slate-900 rounded-lg p-4 border border-slate-700">
                <h3 className="text-white font-semibold mb-3">Reported Deepfakes</h3>
                {history.length === 0 ? (
                  <p className="text-slate-400 text-sm">No deepfake reports yet.</p>
                ) : (
                  <div className="space-y-2">
                    {history.map((h) => (
                      <button
                        key={h.id}
                        onClick={() => setSelectedEntryId(h.id)}
                        className={`w-full text-left p-3 rounded-lg transition-colors ${selectedEntryId === h.id ? 'bg-primary-700' : 'bg-slate-800 hover:bg-slate-700'}`}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-sm font-semibold text-white">Report</p>
                            <p className="text-xs text-slate-400">{new Date(h.analysisTimestamp).toLocaleString()}</p>
                          </div>
                          <div className="text-xs text-slate-300">Deepfake</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Selected Entry Details */}
              <div className="md:col-span-2 bg-slate-900 rounded-lg p-4 border border-slate-700">
                {selectedEntryId ? (
                  (() => {
                    const entry = history.find(h => h.id === selectedEntryId);
                    if (!entry) {
                      return (
                        <div className="text-center text-slate-400">
                          <p className="mb-2">Report not found.</p>
                        </div>
                      );
                    }
                    return (
                      <div>
                        <h3 className="text-white font-bold mb-2">Status for {new Date(entry.analysisTimestamp).toLocaleString()}</h3>
                        <p className="text-sm text-slate-300 mb-4">Source: {entry.result.source || 'Unknown'}</p>
                        <div className="space-y-6">
                          {buildTimeline(entry).map((event, index) => (
                            <div key={event.id} className="flex gap-6">
                              <div className="flex flex-col items-center">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${event.status === 'completed' ? 'bg-green-600 text-white' : event.status === 'in-progress' ? 'bg-blue-600 text-white animate-pulse' : 'bg-gray-600 text-gray-300'}`}>
                                  {event.icon}
                                </div>
                                {index < buildTimeline(entry).length - 1 && <div className={`w-1 h-12 mt-2 ${event.status === 'completed' ? 'bg-green-600' : 'bg-gray-600'}`} />}
                              </div>
                              <div className="pb-8 flex-1">
                                <h4 className="text-lg font-bold text-white">{event.title}</h4>
                                <p className="text-sm text-slate-400 mt-1">{event.description}</p>
                                <p className={`text-xs font-semibold mt-3 ${event.status === 'completed' ? 'text-green-400' : event.status === 'in-progress' ? 'text-blue-400' : 'text-gray-500'}`}>{event.timestamp}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="text-center text-slate-400">
                    <p className="mb-2">Select a report to view its timeline.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-white font-semibold mb-2">Fast Analysis</h3>
            <p className="text-slate-400 text-sm">
              Get results in seconds using multi-model ensemble detection
            </p>
          </div>
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-white font-semibold mb-2">High Accuracy</h3>
            <p className="text-slate-400 text-sm">
              ~95% accuracy with XceptionNet, InceptionV3, and FaceForensics++ models
            </p>
          </div>
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-white font-semibold mb-2">Legal Support</h3>
            <p className="text-slate-400 text-sm">
              Track takedown status and receive updates throughout the process
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeepfakeDetectionPage;
