'use client';

import { useState } from 'react';
import { updateSettings } from '@/app/actions/settings';
import type { Settings } from '@/generated/prisma/browser';

interface Props {
  settings: Settings;
  onClose: () => void;
}

export default function SettingsModal({ settings, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState(settings.geminiApiKey || '');
  const [smtpHost, setSmtpHost] = useState(settings.smtpHost || '');
  const [smtpPort, setSmtpPort] = useState(settings.smtpPort || '');
  const [smtpUser, setSmtpUser] = useState(settings.smtpUser || '');
  const [smtpPass, setSmtpPass] = useState(settings.smtpPass || '');
  const [userEmail, setUserEmail] = useState(settings.userEmail || '');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.set('geminiApiKey', geminiApiKey);
      formData.set('smtpHost', smtpHost);
      formData.set('smtpPort', smtpPort);
      formData.set('smtpUser', smtpUser);
      formData.set('smtpPass', smtpPass);
      formData.set('userEmail', userEmail);
      
      await updateSettings(formData);
      onClose();
    } catch (err) {
      console.error(err);
      alert('Failed to save settings.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Settings</h2>
          <button className="modal-close" onClick={onClose} type="button">✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="card" style={{ padding: '16px' }}>
              <h3 style={{ marginBottom: 12, color: 'var(--cyan)' }}>Gemini AI Config</h3>
              <div className="form-group">
                <label className="form-label">Gemini API Key</label>
                <input 
                  type="password" 
                  className="form-input" 
                  value={geminiApiKey} 
                  onChange={(e) => setGeminiApiKey(e.target.value)} 
                  placeholder="AIzaSy..." 
                />
              </div>
            </div>

            <div className="card" style={{ padding: '16px' }}>
              <h3 style={{ marginBottom: 12, color: 'var(--amber)' }}>Email Nudge Config (SMTP)</h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">SMTP Host</label>
                  <input 
                    className="form-input" 
                    value={smtpHost} 
                    onChange={(e) => setSmtpHost(e.target.value)} 
                    placeholder="smtp.gmail.com" 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">SMTP Port</label>
                  <input 
                    className="form-input" 
                    value={smtpPort} 
                    onChange={(e) => setSmtpPort(e.target.value)} 
                    placeholder="587" 
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 14 }}>
                <div className="form-group">
                  <label className="form-label">SMTP Username</label>
                  <input 
                    className="form-input" 
                    value={smtpUser} 
                    onChange={(e) => setSmtpUser(e.target.value)} 
                    placeholder="you@gmail.com" 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">SMTP App Password</label>
                  <input 
                    type="password" 
                    className="form-input" 
                    value={smtpPass} 
                    onChange={(e) => setSmtpPass(e.target.value)} 
                    placeholder="16-character code" 
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginTop: 14 }}>
                <label className="form-label">Target Email Address (Where to send nudges)</label>
                <input 
                  className="form-input" 
                  value={userEmail} 
                  onChange={(e) => setUserEmail(e.target.value)} 
                  placeholder="you@gmail.com" 
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn" onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
