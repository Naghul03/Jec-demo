import React, { useState, useEffect } from 'react';
import { Server, Radio, CheckCircle2, ShieldCheck, Activity } from 'lucide-react';
import { sourcesAPI } from '../services/api';
import { Header } from '../components/Header';

export const AgentlessSources = () => {
  const [sourcesData, setSourcesData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    sourcesAPI.getSources().then((res) => {
      setSourcesData(res.data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="main-content">
      <Header
        title="Agentless Telemetry Architecture"
        subtitle="Zero endpoint software footprint — ingesting telemetry directly from core organizational infrastructure"
      />

      <div className="page-wrapper">
        
        {/* Agentless Architecture Callout */}
        <div style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--bg-card-border)',
          borderRadius: '14px',
          padding: '1.5rem',
          marginBottom: '1.75rem',
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <Server size={24} color="var(--accent-cyan)" />
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff' }}>
                Agentless Data Collection Layer
              </h2>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
              {sourcesData?.architecture_summary || 'Ingests existing SIEM, syslog, API, and gateway audit feeds without agent installation.'}
            </p>
          </div>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 1rem',
            borderRadius: '9999px',
            backgroundColor: 'rgba(56, 189, 248, 0.12)',
            border: '1px solid var(--accent-cyan)',
            color: 'var(--accent-cyan)',
            fontSize: '0.85rem',
            fontWeight: 700
          }}>
            <Radio size={16} className="animate-pulse" />
            <span>No Endpoint Monitoring Agent Installed</span>
          </div>
        </div>

        {/* Telemetry Sources Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {(sourcesData?.sources || []).map((src) => (
            <div key={src.id} style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--bg-card-border)',
              borderRadius: '14px',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              justify: 'space-between'
            }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>{src.name}</h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Type: {src.type}</span>
                  </div>
                  <span className="badge badge-normal" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <CheckCircle2 size={12} />
                    {src.status}
                  </span>
                </div>

                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                  {src.description}
                </p>
              </div>

              <div style={{
                backgroundColor: 'var(--bg-dark)',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                display: 'flex',
                justify: 'space-between',
                alignItems: 'center',
                fontSize: '0.78rem'
              }}>
                <span style={{ color: 'var(--text-muted)' }}>Events Ingested Today:</span>
                <strong className="mono-text" style={{ color: 'var(--accent-cyan)' }}>{src.events_today.toLocaleString()}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
