import React, { useState, useEffect } from 'react';
import Header from './components/Header.jsx';
import UploadArea from './components/UploadArea.jsx';
import SummaryDisplay from './components/SummaryDisplay.jsx';
import SearchHistory from './components/SearchHistory.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import { AlertCircle, FileText, CheckCircle2 } from 'lucide-react';

const App = () => {
  // Theme state with localStorage persistence
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('docuinsight_dark_mode');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // History state with localStorage persistence
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('docuinsight_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Settings state
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('docuinsight_api_key') || '');
  const [provider, setProvider] = useState(() => localStorage.getItem('docuinsight_provider') || 'openai');

  // UI and Analysis states
  const [currentResult, setCurrentResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [serverStatus, setServerStatus] = useState(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Sync dark mode class and storage
  useEffect(() => {
    localStorage.setItem('docuinsight_dark_mode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Sync history to localStorage
  useEffect(() => {
    localStorage.setItem('docuinsight_history', JSON.stringify(history));
  }, [history]);

  // Check backend server status
  useEffect(() => {
    const checkServer = async () => {
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          const data = await res.json();
          setServerStatus(data);
        }
      } catch (err) {
        console.warn('Backend server not detected at /api/health');
      }
    };
    checkServer();
  }, []);

  // Main analyze submission handler
  const handleAnalyze = async (files, directText = null, customDocTitle = null) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      let res;
      const headers = {};
      if (apiKey) headers['x-api-key'] = apiKey;
      if (provider) headers['x-provider'] = provider;

      if (directText) {
        // Send as JSON text
        res = await fetch('/api/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...headers
          },
          body: JSON.stringify({
            text: directText,
            documentTitle: customDocTitle || 'Direct Document Text'
          })
        });
      } else {
        // Send as FormData files
        const formData = new FormData();
        files.forEach(file => {
          formData.append('files', file);
        });

        res = await fetch('/api/analyze', {
          method: 'POST',
          headers,
          body: formData
        });
      }

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.details || `Server error (${res.status})`);
      }

      const data = await res.json();
      
      const newEntry = {
        id: 'analysis_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
        filename: data.filename || 'Document Analysis',
        createdAt: data.createdAt || new Date().toISOString(),
        metadata: data.metadata,
        analysis: data.analysis
      };

      setCurrentResult(newEntry);
      setHistory(prev => [newEntry, ...prev]);

      // Scroll smoothly to results
      setTimeout(() => {
        document.getElementById('printable-analysis-content')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);

    } catch (err) {
      console.error('Document analysis failed:', err);
      setErrorMessage(err.message || 'An error occurred while analyzing the document.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectHistoryEntry = (entry) => {
    setCurrentResult(entry);
    setErrorMessage(null);
  };

  const handleDeleteHistoryEntry = (id) => {
    setHistory(prev => prev.filter(item => item.id !== id));
    if (currentResult && currentResult.id === id) {
      setCurrentResult(null);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to delete all search & analysis history?')) {
      setHistory([]);
      setCurrentResult(null);
    }
  };

  return (
    <div className={`app-root ${darkMode ? 'dark-theme' : 'light-theme'}`}>
      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onToggleHistory={() => setIsHistoryOpen(!isHistoryOpen)}
        historyCount={history.length}
        serverStatus={serverStatus}
      />

      <main className="main-content">
        <div className="content-container">
          
          {/* Hero Prompt */}
          <div className="hero-banner">
            <h2>Turn Complex Documents into Actionable Intelligence</h2>
            <p>
              Upload any PDF or ZIP archive. Our parser extracts multi-file contents and uses an LLM to generate precise topics, structured key takeaways, and downloadable PDF reports.
            </p>
          </div>

          {/* Upload Area */}
          <UploadArea onAnalyze={handleAnalyze} isLoading={isLoading} />

          {/* Error notification */}
          {errorMessage && (
            <div className="error-alert">
              <AlertCircle size={20} />
              <div>
                <strong>Analysis Failed:</strong> {errorMessage}
              </div>
            </div>
          )}

          {/* Analysis Results Display */}
          {currentResult && (
            <SummaryDisplay
              result={currentResult}
              isMockFallback={currentResult.analysis?.isMockFallback}
            />
          )}

        </div>
      </main>

      {/* History Slide-over Drawer */}
      <SearchHistory
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectEntry={handleSelectHistoryEntry}
        onDeleteEntry={handleDeleteHistoryEntry}
        onClearHistory={handleClearHistory}
        currentSelectedId={currentResult?.id}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKey={apiKey}
        setApiKey={setApiKey}
        provider={provider}
        setProvider={setProvider}
      />

      <footer className="app-footer">
        <div>
          <span>DocuInsight AI Document Analyzer</span>
          <span className="dot">•</span>
          <span>Supports Multi-PDF ZIP extraction, Drag & Drop, Dark Mode & PDF Export</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
