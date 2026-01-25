import React, { useState } from 'react'
import ContentProtectorPage from './pages/ContentProtectorPage'
import DeepfakeDetectionPage from './pages/DeepfakeDetectionPage'
import { Zap, Shield } from 'lucide-react'

type Page = 'protector' | 'deepfake'

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('protector')

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation Header */}
      <nav className="bg-slate-900 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-white">Digital Trust Suite</h1>
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setCurrentPage('protector')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  currentPage === 'protector'
                    ? 'bg-primary-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Shield className="w-4 h-4" />
                <span className="hidden sm:inline">Content Protector</span>
                <span className="sm:hidden">Content Protector</span>
              </button>
              <button
                onClick={() => setCurrentPage('deepfake')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  currentPage === 'deepfake'
                    ? 'bg-primary-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span className="hidden sm:inline">Deepfake Detector</span>
                <span className="sm:hidden">Deepfake Detector</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <div>
        {currentPage === 'protector' && <ContentProtectorPage />}
        {currentPage === 'deepfake' && <DeepfakeDetectionPage />}
      </div>
    </div>
  )
}

export default App
