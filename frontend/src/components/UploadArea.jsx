import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, Archive, X, ArrowRight, Loader2, FileCode } from 'lucide-react';

const UploadArea = ({ onAnalyze, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(Array.from(e.target.files));
    }
  };

  const addFiles = (newFiles) => {
    const validFiles = newFiles.filter(file => {
      const ext = file.name.split('.').pop().toLowerCase();
      return ['pdf', 'zip', 'txt', 'md', 'json'].includes(ext);
    });

    if (validFiles.length < newFiles.length) {
      alert('Some files were ignored. Please upload .pdf, .zip, .txt, or .md files.');
    }

    setSelectedFiles(prev => [...prev, ...validFiles]);
  };

  const removeFile = (indexToRemove) => {
    setSelectedFiles(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = () => {
    if (selectedFiles.length === 0) return;
    onAnalyze(selectedFiles);
  };

  const handleLoadSample = () => {
    const sampleText = `Cloud Architecture & Multi-Region Resilience Plan
Executive Summary:
This document defines the deployment patterns and failover protocols for modern enterprise cloud environments.
Resilience and data replication across availability zones and global regions are essential to maintain 99.99% uptime.

Topic 1: Multi-Region Active-Active Replication
The database engine employs distributed Paxos consensus to synchronize state across primary and secondary regions.
Data replication latency is maintained under 45ms across trans-continental fiber routes.
Automated health checks trigger DNS failover within 15 seconds of zone degradation.

Topic 2: Zero-Trust Security & Perimeter Controls
Every network request requires mutual TLS (mTLS) with cryptographically validated identity certificates.
Secrets and encryption keys are rotated automatically every 30 days via Cloud KMS.
Role-based access control (RBAC) enforces principle of least privilege across all service accounts.

Topic 3: Automated Autoscaling & Resource Optimization
Horizontal Pod Autoscalers dynamically adjust compute nodes based on CPU and memory percentiles.
Idle worker nodes scale to zero during off-peak weekend windows to reduce infrastructure costs by 32%.
Telemetry pipelines stream metrics to Prometheus and Grafana for real-time anomaly detection.`;

    onAnalyze(null, sampleText, 'Sample_Cloud_Resilience_Spec.txt');
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    if (ext === 'zip') return <Archive className="file-item-icon zip" size={20} />;
    if (ext === 'pdf') return <FileText className="file-item-icon pdf" size={20} />;
    return <FileCode className="file-item-icon text" size={20} />;
  };

  return (
    <div className="upload-container">
      <div
        className={`dropzone ${dragActive ? 'drag-active' : ''} ${isLoading ? 'disabled' : ''}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => !isLoading && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.zip,.txt,.md"
          onChange={handleFileChange}
          style={{ display: 'none' }}
          disabled={isLoading}
        />

        <div className="dropzone-content">
          <div className="dropzone-icon-wrap">
            <UploadCloud size={40} />
          </div>
          <h3>Drag & drop your files here</h3>
          <p className="dropzone-hint">
            Supports <strong>PDF</strong> documents and <strong>ZIP</strong> archives (with nested PDFs & docs)
          </p>
          <button 
            type="button" 
            className="btn-browse" 
            disabled={isLoading}
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
          >
            Browse Files
          </button>
        </div>
      </div>

      {selectedFiles.length > 0 && (
        <div className="selected-files-card">
          <div className="selected-files-header">
            <h4>Selected Files ({selectedFiles.length})</h4>
            <button 
              className="btn-text-link" 
              onClick={() => setSelectedFiles([])}
              disabled={isLoading}
            >
              Clear All
            </button>
          </div>

          <div className="file-chips-grid">
            {selectedFiles.map((file, idx) => (
              <div key={idx} className="file-chip">
                {getFileIcon(file.name)}
                <div className="file-chip-info">
                  <span className="file-chip-name" title={file.name}>{file.name}</span>
                  <span className="file-chip-size">{formatFileSize(file.size)}</span>
                </div>
                {!isLoading && (
                  <button 
                    className="file-chip-remove" 
                    onClick={() => removeFile(idx)}
                    title="Remove file"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="action-row">
            <button
              className="btn-primary btn-analyze"
              onClick={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="spinner" />
                  <span>Processing & Extracting Content...</span>
                </>
              ) : (
                <>
                  <span>Analyze Documents with AI</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {selectedFiles.length === 0 && !isLoading && (
        <div className="quick-demo-callout">
          <span>Want to test immediately?</span>
          <button type="button" className="btn-demo" onClick={handleLoadSample}>
            ⚡ Try Sample Architecture Document
          </button>
        </div>
      )}
    </div>
  );
};

export default UploadArea;
