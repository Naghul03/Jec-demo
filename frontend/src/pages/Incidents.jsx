import React, { useState, useEffect } from 'react';
import { AlertTriangle, ShieldCheck, Clock, ArrowRight, CheckCircle2, AlertOctagon } from 'lucide-react';
import { incidentsAPI } from '../services/api';
import { Header } from '../components/Header';
import { SimulationControls } from '../components/SimulationControls';

export const Incidents = () => {
  const [incidents, setIncidents] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchIncidents = async () => {
    try {
      const res = await incidentsAPI.getIncidents();
      setIncidents(res.data);
      if (res.data.length > 0) {
        fetchDetail(res.data[0].incident_code);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDetail = async (code) => {
    try {
      const res = await incidentsAPI.getIncidentDetail(code);
      setSelectedIncident(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const timelineSteps = [
    { title: 'Session Authenticated', desc: 'Valid SSO credentials verified for USR-782', status: 'done' },
    { title: 'Behavioral Context Anomaly', desc: 'Login context deviates from 08:30-18:30 baseline', status: 'done' },
    { title: 'Repeated Authentication Failures', desc: '3 consecutive SSH auth failures on internal host', status: 'done' },
    { title: 'Unseen Target Probing', desc: 'Accessed admin server 10.0.1.5 for first time', status: 'done' },
    { title: 'Risk Score Escalated', desc: 'Dynamic risk score reached 87 / 100 (CRITICAL)', status: 'done' },
    { title: 'Probable Intent Identified', desc: 'Classified as Privilege Escalation with 82% confidence', status: 'done' },
    { title: 'Deception Scenario Activated', desc: 'Fake Admin Environment deployed automatically', status: 'done' },
    { title: 'Decoy Interaction Confirmed', desc: 'Suspicious sudo & shadow hash dump interaction logged', status: 'done' },
    { title: 'Session Containment', desc: 'Session S-102 quarantined / terminated by SOC Admin', status: selectedIncident?.session?.status === 'QUARANTINED' || selectedIncident?.session?.status === 'TERMINATED' ? 'done' : 'active' }
  ];

  return (
    <div className="main-content">
      <Header
        title="Incident Management & Timeline Execution"
        subtitle="End-to-end evidence trail tracking threat detection, intent, deception, and session containment"
      />

      <div className="page-wrapper">
        <SimulationControls onEventTriggered={fetchIncidents} />

        <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: '1.5rem' }}>
          
          {/* Incident List */}
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff', marginBottom: '1rem' }}>Active Security Incidents</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {incidents.map((inc) => (
                <div
                  key={inc.id}
                  onClick={() => fetchDetail(inc.incident_code)}
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid',
                    borderColor: selectedIncident?.incident?.incident_code === inc.incident_code ? 'var(--accent-cyan)' : 'var(--bg-card-border)',
                    borderRadius: '12px',
                    padding: '1.25rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span className="mono-text" style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                      {inc.incident_code}
                    </span>
                    <span className={`badge badge-${inc.severity.toLowerCase()}`}>
                      {inc.severity}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff', marginBottom: '0.4rem' }}>{inc.title}</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <span>Session #{inc.session_id}</span>
                    <span>{new Date(inc.created_at).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Incident Lifecycle Attack Timeline */}
          {selectedIncident ? (
            <div style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--bg-card-border)',
              borderRadius: '14px',
              padding: '1.75rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--bg-card-border)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <span className="mono-text" style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                    {selectedIncident.incident.incident_code}
                  </span>
                  <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#fff', marginTop: '0.2rem' }}>
                    {selectedIncident.incident.title}
                  </h2>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Target Session: <strong style={{ color: '#fff' }}>{selectedIncident.session?.session_id}</strong> | User: {selectedIncident.user?.user_token} ({selectedIncident.user?.display_name})
                  </p>
                </div>
                <span className="badge badge-critical" style={{ fontSize: '0.85rem' }}>
                  {selectedIncident.session?.status}
                </span>
              </div>

              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', marginBottom: '1.25rem' }}>
                Full Lifecycle Execution Timeline
              </h3>

              <div style={{ position: 'relative', paddingLeft: '1.5rem' }}>
                {/* Vertical Line */}
                <div style={{ position: 'absolute', left: '7px', top: '10px', bottom: '10px', width: '2px', backgroundColor: 'var(--bg-card-border)' }} />

                {timelineSteps.map((st, i) => (
                  <div key={i} style={{ position: 'relative', marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                    <div style={{
                      position: 'absolute',
                      left: '-1.5rem',
                      top: '2px',
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      backgroundColor: st.status === 'done' ? 'var(--risk-normal)' : 'var(--risk-critical)',
                      boxShadow: st.status === 'done' ? '0 0 8px var(--risk-normal)' : '0 0 8px var(--risk-critical)',
                      border: '2px solid var(--bg-card)'
                    }} />

                    <div>
                      <h4 style={{ fontSize: '0.88rem', fontWeight: 600, color: '#fff' }}>{st.title}</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{st.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)' }}>Select an incident to inspect timeline execution.</div>
          )}

        </div>
      </div>
    </div>
  );
};
