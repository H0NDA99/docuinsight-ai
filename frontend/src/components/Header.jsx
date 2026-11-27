import React from 'react';
import { Moon, Sun, Sparkles, Settings, History, Layers } from 'lucide-react';

const Header = ({ 
  darkMode, 
  setDarkMode, 
  onOpenSettings, 
  onToggleHistory, 
  historyCount = 0,
  serverStatus 
}) => {
  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="brand-icon">
          <Layers className="icon-pulse" size={24} />
        </div>
        <div>
          <div className="brand-title-wrap">
            <h1>DocuInsight AI</h1>
            <span className="badge-ai">
              <Sparkles size={12} /> LLM Powered
            </span>
          </div>
          <p className="brand-subtitle">PDF & ZIP Document Analysis & Topic Summarizer</p>
        </div>
      </div>

      <div className="header-actions">
        {serverStatus && (
          <div className={`status-pill ${serverStatus.configuredProvider ? 'online' : 'checking'}`}>
            <span className="status-dot"></span>
            <span>{serverStatus.hasOpenAiKey || serverStatus.hasGeminiKey ? 'Live AI Mode' : 'Local Fallback Mode'}</span>
          </div>
        )}

        <button 
          className="btn-icon" 
          onClick={onToggleHistory}
          title="Toggle Search History"
        >
          <History size={18} />
          {historyCount > 0 && <span className="history-badge">{historyCount}</span>}
        </button>

        <button 
          className="btn-icon" 
          onClick={onOpenSettings} 
          title="API Settings"
        >
          <Settings size={18} />
        </button>

        <button 
          className="btn-icon btn-theme-toggle" 
          onClick={() => setDarkMode(!darkMode)}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
};

export default Header;
