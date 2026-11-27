import React, { useState } from 'react';
import { 
  Download, 
  Copy, 
  Check, 
  Clock, 
  BookOpen, 
  FileCheck2, 
  ListOrdered, 
  Sparkles, 
  CheckCircle2, 
  FolderArchive,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import html2pdf from 'html2pdf.js';

const SummaryDisplay = ({ result, isMockFallback }) => {
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showSources, setShowSources] = useState(false);

  if (!result || !result.analysis) return null;

  const { filename, metadata, analysis } = result;
  const { overallSummary, readingTimeMinutes, topics = [], actionItems = [] } = analysis;

  const handleCopy = () => {
    let fullText = `DOCUMENT ANALYSIS REPORT: ${filename}\n`;
    fullText += `========================================\n\n`;
    fullText += `OVERALL SUMMARY:\n${overallSummary}\n\n`;
    fullText += `TOPIC BREAKDOWN:\n`;
    topics.forEach((t, i) => {
      fullText += `\n${i + 1}. ${t.title}\n`;
      fullText += `Summary: ${t.summary}\n`;
      if (t.keyTakeaways && t.keyTakeaways.length > 0) {
        fullText += `Key Points:\n` + t.keyTakeaways.map(p => `  * ${p}`).join('\n') + `\n`;
      }
    });
    if (actionItems.length > 0) {
      fullText += `\nACTION ITEMS:\n` + actionItems.map((a, i) => `${i + 1}. ${a}`).join('\n');
    }

    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleExportPDF = () => {
    setIsExporting(true);
    const element = document.getElementById('printable-analysis-content');
    
    const opt = {
      margin:       [10, 10, 10, 10],
      filename:     `${filename.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_summary.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf()
      .set(opt)
      .from(element)
      .save()
      .then(() => {
        setIsExporting(false);
      })
      .catch((err) => {
        console.error('PDF export error:', err);
        setIsExporting(false);
        alert('Could not generate PDF. Please try again or use your browser print dialog.');
      });
  };

  return (
    <div className="analysis-wrapper">
      <div className="analysis-toolbar">
        <div className="analysis-meta-header">
          <span className="doc-tag">Target: {filename}</span>
          <span className="analysis-date">
            {new Date(result.createdAt || Date.now()).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>

        <div className="toolbar-buttons">
          <button 
            className="btn-secondary" 
            onClick={handleCopy}
            title="Copy structured summary to clipboard"
          >
            {copied ? <Check size={16} className="text-success" /> : <Copy size={16} />}
            <span>{copied ? 'Copied!' : 'Copy Summary'}</span>
          </button>

          <button 
            className="btn-primary" 
            onClick={handleExportPDF}
            disabled={isExporting}
            title="Download formatted summary as PDF"
          >
            <Download size={16} />
            <span>{isExporting ? 'Generating PDF...' : 'Export to PDF'}</span>
          </button>
        </div>
      </div>

      {isMockFallback && (
        <div className="fallback-banner">
          <Sparkles size={18} />
          <div>
            <strong>Demonstration / Local Fallback Mode:</strong> Document parsed successfully! To power this with live GPT-4o or Gemini, add your API key in Settings (top right).
          </div>
        </div>
      )}

      {/* Printable / Renderable Container */}
      <div id="printable-analysis-content" className="printable-report">
        
        {/* Document Stats Cards */}
        <div className="stats-row">
          <div className="stat-card">
            <BookOpen size={20} className="stat-icon" />
            <div>
              <span className="stat-value">{topics.length}</span>
              <span className="stat-label">Precise Topics</span>
            </div>
          </div>

          <div className="stat-card">
            <Clock size={20} className="stat-icon" />
            <div>
              <span className="stat-value">{readingTimeMinutes || 3} min</span>
              <span className="stat-label">Est. Read Time</span>
            </div>
          </div>

          <div className="stat-card">
            <FileCheck2 size={20} className="stat-icon" />
            <div>
              <span className="stat-value">{metadata?.totalWordCount?.toLocaleString() || 'N/A'}</span>
              <span className="stat-label">Words Analyzed</span>
            </div>
          </div>

          <div className="stat-card">
            <FolderArchive size={20} className="stat-icon" />
            <div>
              <span className="stat-value">{metadata?.fileDetails?.length || 1}</span>
              <span className="stat-label">Files Processed</span>
            </div>
          </div>
        </div>

        {/* Executive Overview */}
        <section className="report-section overview-card">
          <div className="section-title-wrap">
            <Sparkles size={20} className="section-icon" />
            <h3>Executive Summary</h3>
          </div>
          <p className="summary-paragraph">{overallSummary}</p>
        </section>

        {/* Structured Topics */}
        <section className="report-section topics-section">
          <div className="section-title-wrap">
            <ListOrdered size={20} className="section-icon" />
            <h3>Structured Topic Breakdown</h3>
          </div>

          <div className="topics-grid">
            {topics.map((topic, idx) => (
              <div key={idx} className="topic-card">
                <div className="topic-header">
                  <div className="topic-number">{idx + 1}</div>
                  <div className="topic-header-text">
                    <h4 className="topic-title">{topic.title}</h4>
                    {topic.tags && topic.tags.length > 0 && (
                      <div className="topic-tags">
                        {topic.tags.map((tag, tIdx) => (
                          <span key={tIdx} className="topic-tag">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <p className="topic-summary">{topic.summary}</p>

                {topic.keyTakeaways && topic.keyTakeaways.length > 0 && (
                  <div className="takeaways-box">
                    <span className="takeaways-heading">Key Takeaways & Evidence:</span>
                    <ul className="takeaways-list">
                      {topic.keyTakeaways.map((point, pIdx) => (
                        <li key={pIdx}>
                          <CheckCircle2 size={15} className="bullet-icon" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Recommended Action Items */}
        {actionItems && actionItems.length > 0 && (
          <section className="report-section actions-section">
            <div className="section-title-wrap">
              <CheckCircle2 size={20} className="section-icon" />
              <h3>Key Action Items & Recommendations</h3>
            </div>
            <ul className="action-items-list">
              {actionItems.map((item, idx) => (
                <li key={idx}>
                  <span className="action-number">{idx + 1}</span>
                  <span className="action-text">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Extracted Files Accordion */}
        {metadata?.fileDetails && metadata.fileDetails.length > 0 && (
          <section className="report-section source-files-section">
            <div 
              className="sources-toggle-header" 
              onClick={() => setShowSources(!showSources)}
            >
              <div className="section-title-wrap">
                <FolderArchive size={18} className="section-icon" />
                <h4>Extracted Files & Sources ({metadata.fileDetails.length})</h4>
              </div>
              <button className="btn-toggle-sources">
                {showSources ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
            </div>

            {showSources && (
              <div className="source-table-wrap">
                <table className="sources-table">
                  <thead>
                    <tr>
                      <th>File / Extracted Entry</th>
                      <th>Format</th>
                      <th>Word Count</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metadata.fileDetails.map((f, i) => (
                      <tr key={i}>
                        <td className="source-name-cell">{f.source}</td>
                        <td><span className={`format-badge ${f.type}`}>{f.type}</span></td>
                        <td>{f.wordCount ? f.wordCount.toLocaleString() : '-'}</td>
                        <td className="source-note-cell">{f.note || (f.error ? `Error: ${f.error}` : 'OK')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

      </div>
    </div>
  );
};

export default SummaryDisplay;
