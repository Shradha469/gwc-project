import React, { useState, useRef } from 'react';
import { Upload, Shield, Search, AlertCircle, CheckCircle, Copy } from 'lucide-react';

interface SearchResult {
  url: string;
  matchPercentage: number;
  title: string;
  domain: string;
}

interface UploadState {
  file: File | null;
  fileName: string;
  results: SearchResult[];
  isSearching: boolean;
  noMatch: boolean;
  reported: boolean;
  error: string | null;
}

const ContentProtectorPage: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadState, setUploadState] = useState<UploadState>({
    file: null,
    fileName: '',
    results: [],
    isSearching: false,
    noMatch: false,
    reported: false,
    error: null,
  });

  const allowedTypes = ['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
  const maxFileSize = 50 * 1024 * 1024; // 50MB

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!allowedTypes.includes(file.type)) {
      setUploadState(prev => ({
        ...prev,
        error: 'Please upload a Word, PDF, or Image file (JPG/PNG)'
      }));
      return;
    }

    // Validate file size
    if (file.size > maxFileSize) {
      setUploadState(prev => ({
        ...prev,
        error: 'File size must be less than 50MB'
      }));
      return;
    }

    setUploadState(prev => ({
      ...prev,
      file,
      fileName: file.name,
      error: null,
      results: [],
      noMatch: false,
      reported: false
    }));
  };

  const handleSearch = async () => {
    if (!uploadState.file) {
      setUploadState(prev => ({
        ...prev,
        error: 'Please select a file first'
      }));
      return;
    }

    setUploadState(prev => ({
      ...prev,
      isSearching: true,
      error: null
    }));

    try {
      // Simulate API call to search web
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock results - randomly show matches or no match
      const hasMatches = Math.random() > 0.3;

      if (hasMatches) {
        const mockResults: SearchResult[] = [
          {
            url: 'https://example-content-site.com/article-123',
            matchPercentage: 85,
            title: 'Similar Content Found',
            domain: 'example-content-site.com'
          },
          {
            url: 'https://similar-domain.com/post-456',
            matchPercentage: 72,
            title: 'Matching Article',
            domain: 'similar-domain.com'
          },
          {
            url: 'https://another-site.com/document-789',
            matchPercentage: 65,
            title: 'Related Content',
            domain: 'another-site.com'
          }
        ];
        setUploadState(prev => ({
          ...prev,
          results: mockResults,
          noMatch: false,
          isSearching: false
        }));
      } else {
        setUploadState(prev => ({
          ...prev,
          results: [],
          noMatch: true,
          isSearching: false
        }));
      }
    } catch (err) {
      setUploadState(prev => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Search failed',
        isSearching: false
      }));
    }
  };

  const handleReportViolation = (url: string) => {
    setUploadState(prev => ({
      ...prev,
      reported: true
    }));

    // Show notification
    setTimeout(() => {
      setUploadState(prev => ({
        ...prev,
        reported: false
      }));
    }, 3000);
  };

  const handleReset = () => {
    setUploadState({
      file: null,
      fileName: '',
      results: [],
      isSearching: false,
      noMatch: false,
      reported: false,
      error: null,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 sm:p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Shield className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600" />
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Content Protector
            </h1>
          </div>
          <p className="text-sm sm:text-base text-slate-400">
            Protect your intellectual property by detecting unauthorized copies
          </p>
        </div>

        {/* Main Upload Section */}
        <div className="bg-slate-800 rounded-2xl shadow-sm p-6 sm:p-8 mb-6 border border-slate-700">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Upload className="w-6 h-6 text-primary-400" />
            Upload Your Content
          </h2>

          {/* File Upload Area */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-600 rounded-xl p-8 text-center cursor-pointer hover:border-primary-500 hover:bg-slate-700/40 transition-all"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".doc,.docx,.pdf,.jpg,.jpeg,.png"
              onChange={handleFileSelect}
              className="hidden"
            />
            <Upload className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-base font-semibold text-white">Click to upload</p>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Word, PDF, or Image (JPG/PNG) • Max 50MB
            </p>
          </div>

          {/* File Info */}
          {uploadState.file && (
            <div className="mt-6 p-4 bg-slate-700 border border-slate-700 rounded-lg">
              <p className="text-sm font-semibold text-white">
                📄 {uploadState.fileName}
              </p>
              <p className="text-xs text-slate-300 mt-1">
                {(uploadState.file.size / 1024 / 1024).toFixed(2)}MB
              </p>
            </div>
          )}

          {/* Error Message */}
          {uploadState.error && (
            <div className="mt-4 p-4 bg-red-900 border border-red-700 rounded-lg flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-300 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-200">{uploadState.error}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleSearch}
              disabled={!uploadState.file || uploadState.isSearching}
              className="flex-1 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-600 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:cursor-not-allowed"
            >
              {uploadState.isSearching ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  Searching...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Search className="w-5 h-5 text-white" />
                  Search Content
                </span>
              )}
            </button>
            {uploadState.file && (
              <button
                onClick={handleReset}
                disabled={uploadState.isSearching}
                className="px-6 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 rounded-lg transition-colors disabled:cursor-not-allowed"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Results Section */}
        {uploadState.results.length > 0 && (
          <div className="bg-slate-800 rounded-2xl shadow-sm p-6 sm:p-8 mb-6 border border-slate-700">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-warning-400" />
              Possible Matches Found ({uploadState.results.length})
            </h3>

            <div className="space-y-4">
              {uploadState.results.map((result, index) => (
                <div
                  key={index}
                  className="p-4 border border-slate-700 rounded-lg hover:border-primary-600 hover:bg-slate-700/40 transition-all"
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {result.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-1 truncate">
                        {result.url}
                      </p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <p className="text-lg font-bold text-warning-400">
                        {result.matchPercentage}%
                      </p>
                      <p className="text-xs text-slate-400">match</p>
                    </div>
                  </div>

                  {/* Match Progress Bar */}
                  <div className="w-full bg-slate-700 rounded-full h-2 mb-4">
                    <div
                      className="h-full bg-warning-400 rounded-full"
                      style={{ width: `${result.matchPercentage}%` }}
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => window.open(result.url, '_blank')}
                      className="flex-1 text-sm bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 px-3 rounded-lg transition-colors"
                    >
                      View Source
                    </button>
                    <button
                      onClick={() => handleReportViolation(result.url)}
                      className="flex-1 text-sm bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-3 rounded-lg transition-colors"
                    >
                      Report Copyright Violation
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Match Message */}
        {uploadState.noMatch && (
          <div className="bg-slate-800 rounded-2xl shadow-sm p-8 mb-6 text-center border border-slate-700">
            <CheckCircle className="w-16 h-16 text-success-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              ✓ Content Protected
            </h3>
            <p className="text-slate-400 mb-6">
              Your content is safe! No unauthorized copies found on the web.
            </p>
            <button
              onClick={handleReset}
              className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
            >
              Check Another File
            </button>
          </div>
        )}

        {/* Report Notification */}
        {uploadState.reported && (
          <div className="fixed bottom-6 left-6 right-6 sm:bottom-8 sm:left-8 sm:right-auto sm:max-w-sm bg-green-600 text-white p-4 rounded-lg shadow-lg flex items-start gap-3">
            <CheckCircle className="w-6 h-6 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Copyright Violation Reported</p>
              <p className="text-sm mt-1">
                The report has been submitted to the platform.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContentProtectorPage;
