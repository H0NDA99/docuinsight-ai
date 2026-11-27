import React, { useState } from 'react';
import { History, Trash2, Search, ArrowRight, X, Clock, FileText, Sparkles } from 'lucide-react';

const SearchHistory = ({ 
  isOpen, 
  onClose, 
  history = [], 
  onSelectEntry, 
  onDeleteEntry, 
  onClearHistory, 
  currentSelectedId 
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const filteredHistory = history.filter(item => {
    const query = searchQuery.toLowerCase();
    const titleMatch = (item.filename || '').toLowerCase().includes(query);
    const summaryMatch = (item.analysis?.overallSummary || '').toLowerCase().includes(query);
    return titleMatch || summaryMatch;
  });

  return (
    <div className="history-drawer-overlay" onClick={onClose}>
      <aside className="history-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="history-header">
          <div className="history-title-wrap">
            <History size={20} />
            <h3>Analysis History</h3>
          </div>
          <button className="btn-icon" onClick={onClose} title="Close drawer">
            <X size={18} />
          </button>
        </div>

        {/* Search bar */}
        <div className="history-search-bar">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search past analyses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="clear-search" onClick={() => setSearchQuery('')}>
              <X size={14} />
            </button>
          )}
        </div>

        {/* Action bar if history exists */}
        {history.length > 0 && (
          <div className="history-stats-bar">
            <span>{history.length} {history.length === 1 ? 'analysis' : 'analyses'} saved</span>
            <button className="btn-link-danger" onClick={onClearHistory}>
              Clear All
            </button>
          </div>
        )}

        {/* History items list */}
        <div className="history-items-list">
          {filteredHistory.length === 0 ? (
            <div className="empty-history-state">
              <FileText size={36} className="empty-icon" />
              <p>No past analyses found.</p>
              <span>Upload a PDF or ZIP file to populate your search history.</span>
            </div>
          ) : (
            filteredHistory.map((item) => {
              const isSelected = item.id === currentSelectedId;
              const topicsCount = item.analysis?.topics?.length || 0;
              const dateStr = new Date(item.createdAt || item.date || Date.now()).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });

              return (
                <div 
                  key={item.id} 
                  className={`history-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    onSelectEntry(item);
                    onClose();
                  }}
                >
                  <div className="history-card-top">
                    <span className="history-filename" title={item.filename}>
                      {item.filename}
                    </span>
                    <button 
                      className="btn-delete-entry"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteEntry(item.id);
                      }}
                      title="Delete from history"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <p className="history-summary-snippet">
                    {item.analysis?.overallSummary || 'No summary preview available.'}
                  </p>

                  <div className="history-card-footer">
                    <div className="history-meta">
                      <Clock size={12} />
                      <span>{dateStr}</span>
                    </div>
                    <span className="topic-badge">
                      <Sparkles size={11} /> {topicsCount} Topics
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};

export default SearchHistory;
