'use client';

import { useState } from 'react';

interface Props {
  stats: {
    total: number; applied: number; nudgeReady: number; nudgeSent: number;
    interviewing: number; closed: number; offers: number; rejections: number;
    ghosted: number; resumeScreen: number; technical: number; behavioral: number;
    responseRate: number;
  };
}

export default function StatsBar({ stats }: Props) {
  const [showFunnel, setShowFunnel] = useState(false);
  const totalFailures = stats.resumeScreen + stats.technical + stats.behavioral;

  const items = [
    { label: 'Total', value: stats.total, color: 'var(--text-primary)' },
    { label: 'Applied', value: stats.applied, color: 'var(--cyan)' },
    { label: 'Nudge Ready', value: stats.nudgeReady, color: 'var(--amber)' },
    { label: 'Interviewing', value: stats.interviewing, color: 'var(--purple)' },
    { label: 'Offers', value: stats.offers, color: 'var(--green)' },
    { label: 'Response Rate', value: `${stats.responseRate}%`, color: 'var(--cyan)' },
  ];

  const funnelItems = [
    { label: 'Resume Screen', value: stats.resumeScreen, color: 'var(--red)' },
    { label: 'Technical', value: stats.technical, color: 'var(--amber)' },
    { label: 'Behavioral', value: stats.behavioral, color: 'var(--purple)' },
  ];

  return (
    <>
      <div className="stats-grid">
        {items.map((item) => (
          <div key={item.label} className="stat-card">
            <div className="stat-value" style={{ background: `linear-gradient(135deg, ${item.color}, ${item.color})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {item.value}
            </div>
            <div className="stat-label">{item.label}</div>
          </div>
        ))}
      </div>
      {totalFailures > 0 && (
        <div style={{ marginBottom: 20 }}>
          <button className="btn btn-sm" onClick={() => setShowFunnel(!showFunnel)} style={{ marginBottom: showFunnel ? 12 : 0 }}>
            {showFunnel ? '▾' : '▸'} Rejection Funnel ({totalFailures})
          </button>
          {showFunnel && (
            <div className="funnel-chart">
              {funnelItems.map((item) => (
                <div key={item.label} className="funnel-bar-wrap">
                  <span className="funnel-label">{item.label}</span>
                  <div className="funnel-track">
                    <div
                      className="funnel-fill"
                      style={{
                        width: `${totalFailures > 0 ? (item.value / totalFailures) * 100 : 0}%`,
                        background: item.color,
                        color: 'var(--bg-primary)',
                      }}
                    >
                      {item.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
