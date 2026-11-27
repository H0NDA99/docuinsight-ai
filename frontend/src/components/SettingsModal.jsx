import React, { useState } from 'react';
import { X, Key, ShieldCheck, Check, Sparkles } from 'lucide-react';

const SettingsModal = ({ 
  isOpen, 
  onClose, 
  apiKey, 
  setApiKey, 
  provider, 
  setProvider 
}) => {
  const [localKey, setLocalKey] = useState(apiKey || '');
  const [localProvider, setLocalProvider] = useState(provider || 'openai');
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    setApiKey(localKey.trim());
    setProvider(localProvider);
    localStorage.setItem('docuinsight_api_key', localKey.trim());
    localStorage.setItem('docuinsight_provider', localProvider);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1000);
  };

  const handleClear = () => {
    setLocalKey('');
    setApiKey('');
    localStorage.removeItem('docuinsight_api_key');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Key size={20} />
            <h3>AI Configuration & API Keys</h3>
          </div>
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-desc">
            You can enter your personal API key here, or leave it empty to use keys from the backend <code>.env</code> file (or built-in local fallback mode).
          </p>

          <div className="form-group">
            <label>LLM Provider</label>
            <div className="provider-options">
              <label className={`provider-radio ${localProvider === 'openai' ? 'active' : ''}`}>
                <input 
                  type="radio" 
                  name="provider" 
                  value="openai" 
                  checked={localProvider === 'openai'} 
                  onChange={(e) => setLocalProvider(e.target.value)} 
                />
                <div>
                  <strong>OpenAI</strong>
                  <span>GPT-4o-mini & GPT-3.5</span>
                </div>
              </label>

              <label className={`provider-radio ${localProvider === 'gemini' ? 'active' : ''}`}>
                <input 
                  type="radio" 
                  name="provider" 
                  value="gemini" 
                  checked={localProvider === 'gemini'} 
                  onChange={(e) => setLocalProvider(e.target.value)} 
                />
                <div>
                  <strong>Google Gemini</strong>
                  <span>Gemini 1.5 Flash</span>
                </div>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label>
              API Key ({localProvider === 'openai' ? 'OpenAI key starting with sk-...' : 'Google AI Studio Key'})
            </label>
            <input 
              type="password"
              placeholder={localProvider === 'openai' ? 'sk-...' : 'AIzaSy...'}
              value={localKey}
              onChange={(e) => setLocalKey(e.target.value)}
              className="input-text"
            />
          </div>

          <div className="security-notice">
            <ShieldCheck size={16} />
            <span>Keys entered here stay in your browser localStorage and are sent only to your local backend server.</span>
          </div>
        </div>

        <div className="modal-footer">
          {localKey && (
            <button className="btn-link-danger" onClick={handleClear}>
              Remove Key
            </button>
          )}
          <div className="footer-right">
            <button className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button className="btn-primary" onClick={handleSave}>
              {saved ? (
                <>
                  <Check size={16} />
                  <span>Saved!</span>
                </>
              ) : (
                <span>Save Settings</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
