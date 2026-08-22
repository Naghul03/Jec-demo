import React, { useState, useEffect } from 'react';
import { Target, Terminal, ShieldAlert, CheckCircle, Zap, Play, Lock } from 'lucide-react';
import { deceptionAPI } from '../services/api';
import { Header } from '../components/Header';
import { SimulationControls } from '../components/SimulationControls';

export const DeceptionCenter = () => {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchScenarios = async () => {
    try {
      const res = await deceptionAPI.getScenarios();
      setScenarios(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScenarios();
  }, []);

  const handleManualTrigger = async (type) => {
    try {
      await deceptionAPI.triggerScenario(type, 'S-102');
      fetchScenarios();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="main-content">
      <Header
        title="Threat-Triggered Deception Center"
        subtitle="Risk-driven decoy honeypots that transform passive traps into dynamic threat confirmation mechanisms"
      />

      <div className="page-wrapper">
        <SimulationControls onEventTriggered={fetchScenarios} />

        {/* Deception Pipeline Banner */}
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
              <Target size={24} color="var(--risk-critical)" />
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff' }}>
                Deception Architecture Concept
              </h2>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
              Abnormal Behavior → Dynamic Risk & Intent Identification → Activate Relevant Decoy → Observe Decoy Interaction → Confirm High-Confidence Threat (96%)
            </p>
          </div>

          <div className="badge badge-critical" style={{ padding: '0.5rem 1rem', fontSize: '0.82rem' }}>
            Threat Confirmation Active
          </div>
        </div>

        {/* Decoy Grid */}
        <div className="decoy-grid">
          {scenarios.map((sc) => {
            const isActivated = sc.status === 'Activated' || sc.status === 'Triggered';
            return (
              <div key={sc.id} className={`decoy-card ${isActivated ? 'activated' : ''}`}>
                <div>
                  <div className="decoy-card-header">
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>{sc.scenario_name}</h3>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Type: {sc.scenario_type}</span>
                    </div>
                    <span className={`badge badge-${isActivated ? 'critical' : 'normal'}`}>
                      {sc.status}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                    {sc.scenario_type === 'fake_admin' ? 'Simulates an administrative management interface for privilege escalation intent confirmation.' :
                     sc.scenario_type === 'fake_ssh' ? 'Simulates an infrastructure Linux SSH daemon host for reconnaissance probing.' :
                     'Simulates sensitive corporate financial asset folders for bulk data exfiltration trapping.'}
                  </p>

                  {/* Decoy Interaction Logs Terminal View */}
                  {sc.interactions && sc.interactions.length > 0 ? (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--risk-critical)', fontWeight: 600, marginBottom: '0.4rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <CheckCircle size={14} />
                          DECEPTION INTERACTION CONFIRMED
                        </span>
                        <span>Confidence: 96%</span>
                      </div>
                      <div className="decoy-terminal-window">
                        {sc.interactions.map((it, idx) => (
                          <div key={idx} className="decoy-log-entry">
                            <span className="decoy-log-time">[{new Date(it.timestamp).toLocaleTimeString()}]</span>
                            <span style={{ color: '#ef4444', fontWeight: 600 }}>{it.interaction_type}: </span>
                            <span style={{ color: '#cbd5e1' }}>{it.description}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px border var(--bg-card-border)',
                      borderRadius: '8px',
                      padding: '1.5rem',
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                      fontSize: '0.82rem',
                      margin: '1rem 0'
                    }}>
                      Decoy environment in Standby mode. Awaiting threat risk threshold activation.
                    </div>
                  )}
                </div>

                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--bg-card-border)' }}>
                  <button
                    onClick={() => handleManualTrigger(sc.scenario_type)}
                    className="btn btn-secondary"
                    style={{ width: '100%', fontSize: '0.8rem' }}
                  >
                    <Zap size={14} color="var(--accent-cyan)" />
                    <span>Simulate Decoy Trigger & Interaction</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
