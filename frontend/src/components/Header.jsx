import React from 'react';
import { ShieldAlert, Radio } from 'lucide-react';

export const Header = ({ title, subtitle }) => {
  return (
    <header className="top-header">
      <div className="header-title-group">
        <h1>{title || 'Security Operations Center'}</h1>
        <p>{subtitle || 'Real-time agentless threat telemetry & explainable risk scoring'}</p>
      </div>

      <div className="header-actions">
        <div className="agentless-badge">
          <Radio size={14} className="animate-pulse" />
          <span>Agentless Infrastructure Collection</span>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.35rem 0.85rem',
          borderRadius: '9999px',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          color: 'var(--risk-normal)',
          fontSize: '0.78rem',
          fontWeight: 600
        }}>
          <div className="pulsing-dot"></div>
          <span>LIVE SIMULATION</span>
        </div>
      </div>
    </header>
  );
};
