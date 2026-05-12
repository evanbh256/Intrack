'use client';

import { useState, useEffect, useCallback } from 'react';
import StatsBar from './StatsBar';
import PipelineBoard from './PipelineBoard';
import ApplicationForm from './ApplicationForm';
import ApplicationDetail from './ApplicationDetail';
import ResumeManager from './ResumeManager';
import SettingsModal from './SettingsModal';
import { requestNotificationPermission, sendNudgeMorningNotification } from '@/lib/notifications';
import type { Application, ResumeVersion, NudgeDraft, Settings } from '@/generated/prisma/browser';
import { useRouter } from 'next/navigation';

type AppWithRelations = Application & {
  resumeVersion: ResumeVersion | null;
  nudgeDrafts: NudgeDraft[];
};

interface Props {
  applications: AppWithRelations[];
  stats: {
    total: number; applied: number; nudgeReady: number; nudgeSent: number;
    interviewing: number; closed: number; offers: number; rejections: number;
    ghosted: number; resumeScreen: number; technical: number; behavioral: number;
    responseRate: number;
  };
  resumes: ResumeVersion[];
  settings: Settings;
}

export default function Dashboard({ applications, stats, resumes, settings }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [showResumes, setShowResumes] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selected, setSelected] = useState<AppWithRelations | null>(null);
  const [schedulerRan, setSchedulerRan] = useState(false);
  const router = useRouter();

  const runScheduler = useCallback(async () => {
    if (schedulerRan) return;
    try {
      const res = await fetch('/api/scheduler/check');
      const data = await res.json();
      if (data.promoted && data.promoted.length > 0) {
        sendNudgeMorningNotification(data.promoted.length);
        router.refresh();
      }
      setSchedulerRan(true);
    } catch (err) {
      console.error('Scheduler check failed:', err);
    }
  }, [schedulerRan, router]);

  useEffect(() => {
    requestNotificationPermission();
    runScheduler();
  }, [runScheduler]);

  const nudgeReadyApps = applications.filter((a) => a.status === 'NUDGE_READY');

  return (
    <>
      <header className="app-header">
        <div className="logo">
          <span>InTrack</span>
        </div>
        <div className="header-actions">
          <button className="btn btn-sm" onClick={() => setShowResumes(true)}>📄 Resumes</button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>+ New Application</button>
          <button className="btn btn-icon" onClick={() => setShowSettings(true)} style={{ position: 'relative', marginLeft: 8 }} title="Settings">
            ⚙️
            {(!settings.geminiApiKey || !settings.smtpPass) && (
              <span style={{ position: 'absolute', top: 0, right: 0, width: 10, height: 10, background: 'var(--amber)', borderRadius: '50%', border: '2px solid var(--bg-secondary)' }} />
            )}
          </button>
        </div>
      </header>

      <main className="main-content">
        {nudgeReadyApps.length > 0 && (
          <div className="nudge-banner">
            <div className="nudge-banner-text">
              <h3 className="nudge-banner-title">It&apos;s Nudge Morning! 👻</h3>
              <div className="nudge-banner-desc">
                {nudgeReadyApps.length} application{nudgeReadyApps.length > 1 ? 's' : ''} ready — {nudgeReadyApps.map((a) => a.company).join(', ')}
              </div>
            </div>
            <button className="btn btn-sm" style={{ color: 'var(--amber)', borderColor: 'rgba(255,179,0,0.3)' }} onClick={() => setSelected(nudgeReadyApps[0])}>
              Review →
            </button>
          </div>
        )}

        <StatsBar stats={stats} />

        <div className="pipeline-header">
          <h2>Pipeline</h2>
        </div>

        {applications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👻</div>
            <div className="empty-state-title">No applications yet</div>
            <div className="empty-state-desc">Add your first application to start tracking your internship pipeline.</div>
            <button className="btn btn-primary" onClick={() => setShowForm(true)} style={{ marginTop: 16 }}>+ Add Application</button>
          </div>
        ) : (
          <PipelineBoard applications={applications} onSelect={setSelected} />
        )}
      </main>

      {showForm && <ApplicationForm resumes={resumes} onClose={() => { setShowForm(false); router.refresh(); }} />}
      {showResumes && <ResumeManager resumes={resumes} onClose={() => { setShowResumes(false); router.refresh(); }} />}
      {showSettings && <SettingsModal settings={settings} onClose={() => { setShowSettings(false); router.refresh(); }} />}
      {selected && <ApplicationDetail app={selected} resumes={resumes} onClose={() => { setSelected(null); router.refresh(); }} />}
    </>
  );
}
