'use client';

import { useState, useRef } from 'react';
import { uploadResume, deleteResume } from '@/app/actions/resumes';
import type { ResumeVersion } from '@/generated/prisma/browser';

interface Props {
  resumes: ResumeVersion[];
  onClose: () => void;
}

export default function ResumeManager({ resumes, onClose }: Props) {
  const [label, setLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file || !label) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.set('file', file);
      formData.set('label', label);
      await uploadResume(formData);
      setLabel('');
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) {
      console.error(err);
      alert('Upload failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this resume version?')) return;
    await deleteResume(id);
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">📄 Resume Versions</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleUpload} style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: 1, minWidth: 140 }}>
              <label className="form-label">Label</label>
              <input className="form-input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Security-Focused" required />
            </div>
            <div className="form-group" style={{ flex: 1, minWidth: 140 }}>
              <label className="form-label">File (.pdf, .docx, .txt)</label>
              <input className="form-input" type="file" ref={fileRef} accept=".pdf,.docx,.txt,.md" required />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginBottom: 0 }}>
              {loading ? <span className="spinner" /> : '⬆'} Upload
            </button>
          </form>

          <div className="resume-list" style={{ marginTop: 16 }}>
            {resumes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-title">No Resumes Uploaded</div>
                <div className="empty-state-desc">Upload a PDF or DOCX file to enable Gemini nudge generation.</div>
              </div>
            ) : (
              resumes.map((r) => (
                <div key={r.id} className="resume-item">
                  <div>
                    <div className="resume-label">{r.label}</div>
                    <div className="resume-meta">
                      {r.extractedText ? `${r.extractedText.length} chars extracted` : 'No text extracted'} · {new Date(r.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>✕</button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
