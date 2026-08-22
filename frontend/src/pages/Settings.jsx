import React, { useState } from 'react';
import { Settings as SettingsIcon, Sliders, Shield, Database, Save } from 'lucide-react';
import { Header } from '../components/Header';

export const Settings = () => {
  const [elevatedThreshold, setElevatedThreshold] = useState(30);
  const [highThreshold, setHighThreshold] = useState(60);
  const [criticalThreshold, setCriticalThreshold] = useState(80);

  return (
    <div className="main-content">
      <Header
        title="SOC Platform System Settings"
        subtitle="Configure risk thresholds, simulation parameters, and database telemetry connectors"
      />

      <div className="page-wrapper">
        <div style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--bg-card-border)',
          borderRadius: '14px',
          padding: '1.75rem',
          maxWidth: '800px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
            <Sliders size={22} color="var(--accent-cyan)" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff' }}>Dynamic Risk Threshold Configuration</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                Elevated Risk Threshold (Default: 30)
              </label>
              <input
                type="number"
                value={elevatedThreshold}
                onChange={(e) => setElevatedThreshold(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '8px',
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--bg-card-border)',
                  color: '#fff'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                High Risk Threshold (Default: 60 — Triggers Deception Consideration)
              </label>
              <input
                type="number"
                value={highThreshold}
                onChange={(e) => setHighThreshold(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '8px',
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--bg-card-border)',
                  color: '#fff'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                Critical Risk Threshold (Default: 80 — Prompts Session Containment)
              </label>
              <input
                type="number"
                value={criticalThreshold}
                onChange={(e) => setCriticalThreshold(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '8px',
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--bg-card-border)',
                  color: '#fff'
                }}
              />
            </div>
          </div>

          <button className="btn btn-primary">
            <Save size={16} />
            <span>Save Threshold Configuration</span>
          </button>
        </div>
      </div>
    </div>
  );
};
