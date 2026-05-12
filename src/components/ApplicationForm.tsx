'use client';

import { useState } from 'react';
import { createApplication } from '@/app/actions/applications';
import type { ResumeVersion } from '@/generated/prisma/browser';

interface Props {
  resumes: ResumeVersion[];
  onClose: () => void;
}

export default function ApplicationForm({ resumes, onClose }: Props) {
  const [mode, setMode] = useState<'manual' | 'quickpaste'>('manual');
  const [quickText, setQuickText] = useState('');
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [url, setUrl] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [resumeVersionId, setResumeVersionId] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  function parseQuickPaste() {
    const lines = quickText.trim().split('\n').map((l) => l.trim()).filter(Boolean);
    // Try to extract company, position, and URL from pasted text
    const urlMatch = quickText.match(/(https?:\/\/[^\s]+)/);
    const emailMatch = quickText.match(/[\w.+-]+@[\w-]+\.[\w.]+/);

    if (urlMatch) setUrl(urlMatch[1]);
    if (emailMatch) setContactEmail(emailMatch[1]);

    // Heuristic: first non-URL, non-email line is the position, second is the company
    const textLines = lines.filter((l) => !l.match(/^https?:\/\//) && !l.match(/[\w.+-]+@[\w-]+\.[\w.]+/));
    if (textLines.length >= 2) {
      setPosition(textLines[0]);
      setCompany(textLines[1]);
    } else if (textLines.length === 1) {
      // Try "Position at Company" or "Position - Company" pattern
      const atMatch = textLines[0].match(/^(.+?)\s+(?:at|@|-|–|—|,)\s+(.+)$/i);
      if (atMatch) {
        setPosition(atMatch[1].trim());
        setCompany(atMatch[2].trim());
      } else {
        setPosition(textLines[0]);
      }
    }

    // Remaining text becomes the JD
    const remaining = lines.slice(Math.min(textLines.length, 2)).join('\n');
    if (remaining) setJobDescription(remaining);

    setMode('manual');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.set('company', company);
      formData.set('position', position);
      formData.set('url', url);
      formData.set('contactEmail', contactEmail);
      formData.set('jobDescription', jobDescription);
      formData.set('resumeVersionId', resumeVersionId);
      formData.set('notes', notes);
      await createApplication(formData);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <h2 className="modal-title">➕ New Application</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="tab-group">
          <button className={`tab ${mode === 'manual' ? 'active' : ''}`} onClick={() => setMode('manual')}>Manual Entry</button>
          <button className={`tab ${mode === 'quickpaste' ? 'active' : ''}`} onClick={() => setMode('quickpaste')}>Quick Paste</button>
        </div>

        {mode === 'quickpaste' ? (
          <div className="modal-body">
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Paste a raw job listing block below. InTrack will extract the position, company, URL, and contact info.
            </p>
            <div className="form-group">
              <textarea
                className="form-textarea"
                value={quickText}
                onChange={(e) => setQuickText(e.target.value)}
                placeholder={"Software Engineer Intern\nAcme Corp\nhttps://acme.com/careers/123\nrecruiter@acme.com\n\nWe are looking for..."}
                style={{ minHeight: 200 }}
              />
            </div>
            <div className="modal-footer" style={{ borderTop: 'none', marginTop: 0, paddingTop: 0 }}>
              <button className="btn btn-primary" onClick={parseQuickPaste} disabled={!quickText.trim()}>
                ⚡ Parse & Fill Fields
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Company *</label>
                  <input className="form-input" value={company} onChange={(e) => setCompany(e.target.value)} required placeholder="Acme Corp" />
                </div>
                <div className="form-group">
                  <label className="form-label">Position *</label>
                  <input className="form-input" value={position} onChange={(e) => setPosition(e.target.value)} required placeholder="Software Engineer Intern" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">URL</label>
                  <input className="form-input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Email</label>
                  <input className="form-input" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="recruiter@..." />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Job Description *</label>
                <textarea className="form-textarea" value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} required placeholder="Paste the full job description here..." style={{ minHeight: 140 }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Resume Version</label>
                  <select className="form-select" value={resumeVersionId} onChange={(e) => setResumeVersionId(e.target.value)}>
                    <option value="">None</option>
                    {resumes.map((r) => (
                      <option key={r.id} value={r.id}>{r.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <input className="form-input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes..." />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <span className="spinner" /> : '👻'} Create Application
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
