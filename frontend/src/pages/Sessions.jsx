import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, Shield, AlertTriangle, X, CheckCircle, Ban, Eye, BrainCircuit, Activity, Lock } from 'lucide-react';
import { sessionsAPI, riskAPI } from '../services/api';
import { Header } from '../components/Header';
import { SimulationControls } from '../components/SimulationControls';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const Sessions = () => {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [riskDetail, setRiskDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionNotes, setActionNotes] = useState('');
  const [searchParams] = useSearchParams();

  const fetchSessions = async () => {
    try {
      const res = await sessionsAPI.getSessions();
      setSessions(res.data);

      const targetId = searchParams.get('id');
      if (targetId) {
        openSessionDetail(targetId);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [searchParams]);

  const openSessionDetail = async (sessionId) => {
    try {
      const sessRes = await sessionsAPI.getSessionDetail(sessionId);
      setSelectedSession(sessRes.data);

      const riskRes = await riskAPI.getRiskAnalysis(sessionId);
      setRiskDetail(riskRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuarantine = async () => {
    if (!selectedSession) return;
    try {
      await sessionsAPI.quarantineSession(selectedSession.session_id, actionNotes);
      openSessionDetail(selectedSession.session_id);
      fetchSessions();
      setActionNotes('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleTerminate = async () => {
    if (!selectedSession) return;
    try {
      await sessionsAPI.terminateSession(selectedSession.session_id, actionNotes);
      openSessionDetail(selectedSession.session_id);
      fetchSessions();
      setActionNotes('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="main-content">
      <Header
        title="Session-Based Security Isolation"
        subtitle="Contain suspicious behavioral sessions without automatically revoking the entire employee identity"
      />

      <div className="page-wrapper">
        <SimulationControls onEventTriggered={fetchSessions} />

        {/* Informational Callout */}
        <div style={{
          backgroundColor: 'rgba(56, 189, 248, 0.08)',
          border: '1px solid rgba(56, 189, 248, 0.2)',
          borderRadius: '10px',
          padding: '1rem 1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.85rem'
        }}>
          <Shield size={22} color="var(--accent-cyan)" />
          <div>
            <h4 style={{ fontSize: '0.88rem', fontWeight: 600, color: '#fff' }}>Session-Based Granular Containment Concept</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              An employee identity (e.g. <strong>USR-782</strong>) may have multiple active sessions. Suspicious activity in Session <strong>S-102</strong> triggers quarantine or termination specifically for S-102 while preserving normal access in Session <strong>S-101</strong>.
            </p>
          </div>
        </div>

        {/* Sessions Table */}
        <div className="table-container">
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--bg-card-border)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>Monitored Employee Sessions</h3>
          </div>

          <table className="soc-table">
            <thead>
              <tr>
                <th>Session ID</th>
                <th>Pseudonymized User</th>
                <th>Employee Role</th>
                <th>Source Context</th>
                <th>Risk Score</th>
                <th>ML Anomaly</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id}>
                  <td className="mono-text" style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{s.session_id}</td>
                  <td style={{ fontWeight: 600 }}>{s.user?.user_token || 'USR-UNKNOWN'} ({s.user?.display_name})</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{s.user?.role}</td>
                  <td className="mono-text" style={{ fontSize: '0.78rem' }}>{s.source_context}</td>
                  <td>
                    <span className={`badge badge-${s.risk_score >= 80 ? 'critical' : s.risk_score >= 60 ? 'high' : s.risk_score >= 30 ? 'elevated' : 'normal'}`}>
                      {s.risk_score} / 100
                    </span>
                  </td>
                  <td className="mono-text">{(s.anomaly_score * 100).toFixed(0)}%</td>
                  <td>
                    <span style={{
                      color: s.status === 'TERMINATED' ? 'var(--text-muted)' : s.status === 'QUARANTINED' ? 'var(--risk-elevated)' : s.status === 'CRITICAL' ? 'var(--risk-critical)' : 'var(--risk-normal)',
                      fontWeight: 600,
                      fontSize: '0.78rem'
                    }}>
                      {s.status}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => openSessionDetail(s.session_id)}
                      className="btn btn-secondary"
                      style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem' }}
                    >
                      Inspect Session
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Session Deep Investigation Modal */}
      {selectedSession && (
        <div className="modal-overlay" onClick={() => setSelectedSession(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#fff' }}>Investigation: Session {selectedSession.session_id}</h2>
                  <span className={`badge badge-${selectedSession.risk_score >= 80 ? 'critical' : selectedSession.risk_score >= 60 ? 'high' : 'normal'}`}>
                    {selectedSession.status}
                  </span>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                  User Token: <strong style={{ color: 'var(--accent-cyan)' }}>{selectedSession.user?.user_token}</strong> ({selectedSession.user?.display_name}) | Role: {selectedSession.user?.role}
                </p>
              </div>
              <button onClick={() => setSelectedSession(null)} style={{ color: 'var(--text-muted)' }}><X size={22} /></button>
            </div>

            {/* Quick Metrics Bar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ backgroundColor: 'var(--bg-input)', padding: '0.85rem', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Dynamic Risk Score</span>
                <strong style={{ fontSize: '1.4rem', color: selectedSession.risk_score >= 80 ? 'var(--risk-critical)' : 'var(--risk-normal)' }}>{selectedSession.risk_score} / 100</strong>
              </div>
              <div style={{ backgroundColor: 'var(--bg-input)', padding: '0.85rem', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>ML Anomaly Score</span>
                <strong style={{ fontSize: '1.4rem', color: 'var(--accent-cyan)' }}>{(selectedSession.anomaly_score * 100).toFixed(0)}%</strong>
              </div>
              <div style={{ backgroundColor: 'var(--bg-input)', padding: '0.85rem', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Probable Threat Intent</span>
                <strong style={{ fontSize: '1rem', color: '#fff' }}>{selectedSession.probable_intent || 'Privilege Escalation'}</strong>
              </div>
              <div style={{ backgroundColor: 'var(--bg-input)', padding: '0.85rem', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Threat Confidence</span>
                <strong style={{ fontSize: '1.4rem', color: 'var(--risk-critical)' }}>{(selectedSession.threat_confidence * 100).toFixed(0)}%</strong>
              </div>
            </div>

            {/* Expected vs Observed Behavior */}
            <div style={{ backgroundColor: 'var(--bg-dark)', border: '1px solid var(--bg-card-border)', borderRadius: '10px', padding: '1rem 1.25rem', marginBottom: '1.5rem' }}>
              <h4 style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>
                Behavioral Deviation Analysis
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.82rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Expected Role Baseline ({selectedSession.user?.role}):</span>
                  <p style={{ color: 'var(--risk-normal)' }}>✓ Active 08:30–18:30; Finance Portal & CRM; Infrastructure access: Rare.</p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block' }}>Observed Session Behavior:</span>
                  <p style={{ color: 'var(--risk-critical)' }}>⚠ Unusual login time; Repeated SSH failures; Admin server probing; Privilege escalation attempts.</p>
                </div>
              </div>
            </div>

            {/* Rule Evidence & Explainable Breakdown */}
            {riskDetail && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff', marginBottom: '0.75rem' }}>
                  Explainable Risk Breakdown
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {riskDetail.explainable_breakdown.map((item, idx) => (
                    <div key={idx} style={{
                      backgroundColor: 'var(--bg-input)',
                      borderLeft: '4px solid var(--accent-cyan)',
                      padding: '0.65rem 1rem',
                      borderRadius: '4px',
                      display: 'flex',
                      justify: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.82rem'
                    }}>
                      <div>
                        <strong style={{ color: '#fff' }}>{item.source}</strong>
                        <p style={{ color: 'var(--text-secondary)' }}>{item.description}</p>
                      </div>
                      <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--risk-critical)' }}>+{item.points} pts</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Containment Actions Box */}
            <div style={{
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '12px',
              padding: '1.25rem'
            }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Lock size={18} color="var(--risk-critical)" />
                Evidence-Based Session Containment Controls
              </h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Select an evidence-driven action for <strong>Session {selectedSession.session_id}</strong>. Note that other sessions belonging to {selectedSession.user?.display_name} will remain active.
              </p>

              <div style={{ marginBottom: '1rem' }}>
                <input
                  type="text"
                  placeholder="Optional administrator containment notes..."
                  value={actionNotes}
                  onChange={(e) => setActionNotes(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.85rem',
                    borderRadius: '6px',
                    backgroundColor: 'var(--bg-dark)',
                    border: '1px solid var(--bg-card-border)',
                    color: '#fff',
                    fontSize: '0.82rem'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={handleQuarantine} className="btn btn-warning" style={{ flex: 1 }}>
                  <AlertTriangle size={16} />
                  <span>Quarantine Session</span>
                </button>
                <button onClick={handleTerminate} className="btn btn-danger" style={{ flex: 1 }}>
                  <Ban size={16} />
                  <span>Terminate Session</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
