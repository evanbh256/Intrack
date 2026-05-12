'use client';

import { type Application, type ResumeVersion, type NudgeDraft } from '@/generated/prisma/browser';

type AppWithRelations = Application & {
  resumeVersion: ResumeVersion | null;
  nudgeDrafts: NudgeDraft[];
};

interface Props {
  applications: AppWithRelations[];
  onSelect: (app: AppWithRelations) => void;
}

const COLUMNS = [
  { key: 'DRAFT', label: 'Draft', color: 'var(--text-muted)' },
  { key: 'APPLIED', label: 'Applied', color: 'var(--cyan)' },
  { key: 'NUDGE_READY', label: 'Nudge Ready', color: 'var(--amber)' },
  { key: 'NUDGE_SENT', label: 'Nudge Sent', color: 'var(--green)' },
  { key: 'INTERVIEWING', label: 'Interviewing', color: 'var(--purple)' },
  { key: 'CLOSED', label: 'Closed', color: 'var(--red)' },
];

const BADGE_CLASS: Record<string, string> = {
  DRAFT: 'badge-draft', APPLIED: 'badge-applied', NUDGE_READY: 'badge-nudge-ready',
  NUDGE_SENT: 'badge-nudge-sent', INTERVIEWING: 'badge-interviewing', CLOSED: 'badge-closed',
};

function daysSince(date: Date | null): string {
  if (!date) return '';
  const days = Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));
  return days === 0 ? 'today' : `${days}d ago`;
}

export default function PipelineBoard({ applications, onSelect }: Props) {
  if (applications.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-title">No applications yet</div>
        <div className="empty-state-desc">Click &quot;+ New Application&quot; to add your first role and start tracking!</div>
      </div>
    );
  }

  return (
    <div className="pipeline-columns">
      {COLUMNS.map((col) => {
        const apps = applications.filter((a) => a.status === col.key);
        return (
          <div key={col.key} className="pipeline-column">
            <div className="column-header">
              <span className="column-title" style={{ color: col.color }}>{col.label}</span>
              <span className="column-count">{apps.length}</span>
            </div>
            <div className="column-cards">
              {apps.length === 0 ? (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>
                  No applications
                </div>
              ) : (
                apps.map((app) => (
                  <div key={app.id} className="app-card" onClick={() => onSelect(app)}>
                    <div className="app-card-company">{app.company}</div>
                    <div className="app-card-position">{app.position}</div>
                    <div className="app-card-meta">
                      <span className={`badge ${BADGE_CLASS[app.status]}`}>{col.label}</span>
                      <span className="app-card-days">
                        {app.status === 'APPLIED' && app.appliedAt ? daysSince(app.appliedAt) : ''}
                        {app.status === 'CLOSED' && app.closeReason ? app.closeReason.toLowerCase() : ''}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
