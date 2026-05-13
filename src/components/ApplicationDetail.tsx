'use client';

import { useState } from 'react';
import { updateStatus, deleteApplication, updateApplication, timeSkipApplication } from '@/app/actions/applications';
import type { Application, ResumeVersion, NudgeDraft } from '@/generated/prisma/browser';

type AppWithRelations = Application & {
  resumeVersion: ResumeVersion | null;
  nudgeDrafts: NudgeDraft[];
};

interface Props {
  app: AppWithRelations;
  resumes: ResumeVersion[];
  onClose: () => void;
}

const STATUS_ACTIONS: Record<string, Array<{ label: string; status: string; className: string }>> = {
  DRAFT: [{ label: '🚀 Mark Applied', status: 'APPLIED', className: 'btn-primary' }],
  APPLIED: [
    { label: '💬 Mark Interviewing', status: 'INTERVIEWING', className: 'btn-primary' },
  ],
  NUDGE_READY: [
    { label: '💬 Mark Interviewing', status: 'INTERVIEWING', className: 'btn-primary' },
  ],
  NUDGE_SENT: [
    { label: '💬 Mark Interviewing', status: 'INTERVIEWING', className: 'btn-primary' },
  ],
  INTERVIEWING: [],
};

export default function ApplicationDetail({ app, resumes, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [showClose, setShowClose] = useState(false);
  const [closeReason, setCloseReason] = useState('GHOSTED');
  const [failureStage, setFailureStage] = useState('');
  const [showNudge, setShowNudge] = useState(false);
  const [nudgeLoading, setNudgeLoading] = useState(false);
  const [currentDraft, setCurrentDraft] = useState<NudgeDraft | null>(app.nudgeDrafts[0] || null);
  const [editing, setEditing] = useState(false);
  const [editCompany, setEditCompany] = useState(app.company);
  const [editPosition, setEditPosition] = useState(app.position);
  const [editUrl, setEditUrl] = useState(app.url || '');
  const [editEmail, setEditEmail] = useState(app.contactEmail || '');
  const [editJD, setEditJD] = useState(app.jobDescription);
  const [editResume, setEditResume] = useState(app.resumeVersionId || '');
  const [editNotes, setEditNotes] = useState(app.notes || '');
  const [copied, setCopied] = useState(false);

  const handleCopyNudge = () => {
    if (!currentDraft) return;
    navigator.clipboard.writeText(`Subject: ${currentDraft.subject}\n\n${currentDraft.body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  async function handleStatusChange(newStatus: string) {
    setLoading(true);
    try {
      await updateStatus(app.id, newStatus as 'APPLIED' | 'NUDGE_READY' | 'NUDGE_SENT' | 'INTERVIEWING' | 'CLOSED');
      onClose();
    } finally { setLoading(false); }
  }

  async function handleClose() {
    setLoading(true);
    try {
      await updateStatus(app.id, 'CLOSED', {
        closeReason: closeReason as 'REJECTION' | 'GHOSTED' | 'OFFER',
        failureStage: failureStage ? failureStage as 'RESUME_SCREEN' | 'TECHNICAL' | 'BEHAVIORAL' | 'OTHER' : undefined,
      });
      onClose();
    } finally { setLoading(false); }
  }

  async function handleDelete() {
    if (!confirm('Delete this application permanently?')) return;
    setLoading(true);
    try {
      await deleteApplication(app.id);
      onClose();
    } finally { setLoading(false); }
  }

  async function handleGenerateNudge() {
    setNudgeLoading(true);
    try {
      const res = await fetch('/api/nudge/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: app.id }),
      });
      const data = await res.json();
      if (data.error) { alert(data.error); return; }
      setCurrentDraft(data.draft);
      setShowNudge(true);
    } catch (err) {
      alert('Failed to generate nudge. Check console.');
      console.error(err);
    } finally { setNudgeLoading(false); }
  }

  async function handleApproveNudge() {
    setLoading(true);
    try {
      await updateStatus(app.id, 'NUDGE_SENT');
      onClose();
    } finally { setLoading(false); }
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.set('company', editCompany);
      formData.set('position', editPosition);
      formData.set('url', editUrl);
      formData.set('contactEmail', editEmail);
      formData.set('jobDescription', editJD);
      formData.set('resumeVersionId', editResume);
      formData.set('notes', editNotes);
      await updateApplication(app.id, formData);
      setEditing(false);
      onClose();
    } finally { setLoading(false); }
  }



  async function handleTimeSkip() {
    setLoading(true);
    try {
      await timeSkipApplication(app.id);
      onClose();
    } catch (err) {
      console.error(err);
      alert('Time skip failed');
    } finally { setLoading(false); }
  }

  const actions = STATUS_ACTIONS[app.status] || [];

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{app.company}</h2>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 2 }}>{app.position}</div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {editing ? (
          <form onSubmit={handleSaveEdit}>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input className="form-input" value={editCompany} onChange={(e) => setEditCompany(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Position</label>
                  <input className="form-input" value={editPosition} onChange={(e) => setEditPosition(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">URL</label>
                  <input className="form-input" value={editUrl} onChange={(e) => setEditUrl(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Email</label>
                  <input className="form-input" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Job Description</label>
                <textarea className="form-textarea" value={editJD} onChange={(e) => setEditJD(e.target.value)} style={{ minHeight: 120 }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Resume</label>
                  <select className="form-select" value={editResume} onChange={(e) => setEditResume(e.target.value)}>
                    <option value="">None</option>
                    {resumes.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <input className="form-input" value={editNotes} onChange={(e) => setEditNotes(e.target.value)} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setEditing(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? <span className="spinner" /> : 'Save'}</button>
            </div>
          </form>
        ) : showNudge && currentDraft ? (
          <div className="modal-body">
            <div className="nudge-preview">
              <div className="nudge-subject">Subject: {currentDraft.subject}</div>
              <div className="nudge-body">{currentDraft.body}</div>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Copy this email, send it, then click &quot;Approve &amp; Mark Sent&quot; below.
            </p>
            <div className="modal-footer" style={{ borderTop: 'none', marginTop: 0, paddingTop: 0 }}>
              <button className="btn" onClick={() => { setShowNudge(false); }}>Back</button>
              <button className="btn" onClick={handleCopyNudge}>
                {copied ? '✅ Copied' : '📋 Copy Nudge'}
              </button>
              <button className="btn" onClick={handleGenerateNudge} disabled={nudgeLoading}>
                {nudgeLoading ? <span className="spinner" /> : '🔄'} Regenerate
              </button>
              <button className="btn btn-success" onClick={handleApproveNudge} disabled={loading}>
                {loading ? <span className="spinner" /> : '✅'} Approve &amp; Mark Sent
              </button>
            </div>
          </div>
        ) : (
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, fontSize: '0.82rem' }}>
              <div><span style={{ color: 'var(--text-muted)' }}>Status:</span> <span className={`badge badge-${app.status.toLowerCase().replace('_', '-')}`}>{app.status.replace('_', ' ')}</span></div>
              <div><span style={{ color: 'var(--text-muted)' }}>Resume:</span> {app.resumeVersion?.label || 'None'}</div>
              {app.url && <div><span style={{ color: 'var(--text-muted)' }}>URL:</span> <a href={app.url} target="_blank" rel="noreferrer" style={{ color: 'var(--cyan)' }}>{app.url.substring(0, 40)}...</a></div>}
              {app.contactEmail && <div><span style={{ color: 'var(--text-muted)' }}>Contact:</span> {app.contactEmail}</div>}
              {app.appliedAt && <div><span style={{ color: 'var(--text-muted)' }}>Applied:</span> {new Date(app.appliedAt).toLocaleDateString()}</div>}
              {app.notes && <div><span style={{ color: 'var(--text-muted)' }}>Notes:</span> {app.notes}</div>}
              {app.closeReason && <div><span style={{ color: 'var(--text-muted)' }}>Outcome:</span> {app.closeReason}</div>}
              {app.failureStage && <div><span style={{ color: 'var(--text-muted)' }}>Failed at:</span> {app.failureStage.replace('_', ' ')}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Job Description</label>
              <div style={{ background: 'var(--bg-glass)', padding: 14, borderRadius: 'var(--radius)', fontSize: '0.8rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', maxHeight: 180, overflow: 'auto', whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
                {app.jobDescription}
              </div>
            </div>

            {showClose && (
              <div className="card" style={{ borderColor: 'rgba(255,59,92,0.2)' }}>
                <h3 style={{ fontSize: '0.85rem', marginBottom: 10 }}>Close Application</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Reason</label>
                    <select className="form-select" value={closeReason} onChange={(e) => setCloseReason(e.target.value)}>
                      <option value="GHOSTED">Ghosted</option>
                      <option value="REJECTION">Rejection</option>
                      <option value="OFFER">Offer 🎉</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Failure Stage</label>
                    <select className="form-select" value={failureStage} onChange={(e) => setFailureStage(e.target.value)}>
                      <option value="">N/A</option>
                      <option value="RESUME_SCREEN">Resume Screen</option>
                      <option value="TECHNICAL">Technical Interview</option>
                      <option value="BEHAVIORAL">Behavioral Interview</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                </div>
                <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                  <button className="btn btn-danger btn-sm" onClick={handleClose} disabled={loading}>{loading ? <span className="spinner" /> : 'Confirm Close'}</button>
                  <button className="btn btn-sm" onClick={() => setShowClose(false)}>Cancel</button>
                </div>
              </div>
            )}

            <div className="modal-footer">
              <button className="btn btn-danger btn-sm" onClick={handleDelete} disabled={loading}>🗑 Delete</button>
              <button className="btn btn-sm" onClick={() => setEditing(true)}>✏️ Edit</button>
              {app.status !== 'CLOSED' && <button className="btn btn-sm" onClick={() => setShowClose(true)}>📕 Close</button>}
              
              <button className="btn btn-sm" onClick={handleTimeSkip} disabled={loading} style={{ borderColor: 'var(--amber)', color: 'var(--amber)' }}>
                ⏳ Time Skip
              </button>

              {(app.status === 'NUDGE_READY' || app.status === 'APPLIED') && (
                <button className="btn btn-primary btn-sm" onClick={handleGenerateNudge} disabled={nudgeLoading}>
                  {nudgeLoading ? <span className="spinner" /> : '👻'} Generate Nudge
                </button>
              )}
              
              {actions.map((a) => (
                <button key={a.status} className={`btn ${a.className} btn-sm`} onClick={() => handleStatusChange(a.status)} disabled={loading}>
                  {loading ? <span className="spinner" /> : a.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
