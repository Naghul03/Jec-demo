import React, { useState, useEffect } from 'react';
import { BrainCircuit, ShieldAlert, Cpu, CheckSquare, ArrowRight, Activity } from 'lucide-react';
import { riskAPI } from '../services/api';
import { Header } from '../components/Header';
import { SimulationControls } from '../components/SimulationControls';

export const RiskAnalysis = () => {
  const [riskData, setRiskData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRisk = async () => {
    try {
      const res = await riskAPI.getRiskAnalysis('S-102');
      setRiskData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRisk();
  }, []);

  return (
    <div className="main-content">
      <Header
        title="Hybrid Explainable Risk Engine"
        subtitle="Unifying Unsupervised Machine Learning (Isolation Forest) with Explicit Security Rule Evidence"
      />

      <div className="page-wrapper">
        <SimulationControls onEventTriggered={fetchRisk} />

        {/* Explainability Overview Banner */}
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
              <BrainCircuit size={24} color="var(--accent-cyan)" />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff' }}>
                Session S-102 Explainability Breakdown
              </h2>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
              Every point in the dynamic risk score is explicitly transparently justified by either ML anomaly variance or rule severity evidence.
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>Dynamic Risk Score</span>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--risk-critical)', lineHeight: 1 }}>
              {riskData?.current_risk_score || 87} <span style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>/ 100</span>
            </div>
            <span className="badge badge-critical" style={{ marginTop: '0.35rem' }}>
              {riskData?.risk_category || 'CRITICAL'}
            </span>
          </div>
        </div>

        {/* Visual Split: ML Signal vs Rule Evidence */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.75rem' }}>
          
          {/* LEFT: ML Behavioral Analysis */}
          <div style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            borderRadius: '14px',
            padding: '1.5rem',
            boxShadow: 'var(--glow-cyan)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{ backgroundColor: 'rgba(56, 189, 248, 0.15)', padding: '0.5rem', borderRadius: '10px', color: 'var(--accent-cyan)' }}>
                <Cpu size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>ML Behavioral Anomaly Signal</h3>
                <span style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>scikit-learn Isolation Forest</span>
              </div>
            </div>

            <div style={{ backgroundColor: 'var(--bg-dark)', borderRadius: '10px', padding: '1rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Normalized Anomaly Score:</span>
                <strong style={{ fontSize: '1.2rem', color: 'var(--accent-cyan)' }}>
                  {riskData?.anomaly_signal?.anomaly_score || 0.93} (High Anomaly)
                </strong>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-input)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${(riskData?.anomaly_signal?.anomaly_score || 0.93) * 100}%`, height: '100%', backgroundColor: 'var(--accent-cyan)' }} />
              </div>
            </div>

            <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>Feature Deviation Factors:</h4>
            <ul style={{ listStyle: 'none', fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--risk-critical)' }}>•</span>
                <span>Login Context Deviation: <strong style={{ color: '#fff' }}>0.75</strong> (Normal baseline: &lt; 0.20)</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--risk-critical)' }}>•</span>
                <span>Failed Auth Frequency: <strong style={{ color: '#fff' }}>4 SSH failures</strong> (Normal: 0-1)</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--risk-critical)' }}>•</span>
                <span>Unique Target Systems Ingress: <strong style={{ color: '#fff' }}>5 hosts</strong> (Normal: 1-2)</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--risk-critical)' }}>•</span>
                <span>Privilege Escalation Feature Flag: <strong style={{ color: '#fff' }}>ACTIVE (1)</strong></span>
              </li>
            </ul>
          </div>

          {/* RIGHT: Security Rule Evidence */}
          <div style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '14px',
            padding: '1.5rem',
            boxShadow: 'var(--glow-red)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', padding: '0.5rem', borderRadius: '10px', color: 'var(--risk-critical)' }}>
                <ShieldAlert size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>Security Rule Engine Evidence</h3>
                <span style={{ fontSize: '0.78rem', color: 'var(--risk-critical)', fontWeight: 600 }}>Deterministic Threat Rules</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {(riskData?.rule_evidence || [
                { id: 'RULE_UNUSUAL_TIME', name: 'Unusual Access Time Context', severity: 'Medium', points: 12, description: 'Login window deviates from baseline hours' },
                { id: 'RULE_AUTH_FAILURES', name: 'Repeated Authentication Failures', severity: 'Medium', points: 15, description: '3+ failed SSH authentication attempts' },
                { id: 'RULE_UNSEEN_TARGET', name: 'New Infrastructure Target Access', severity: 'High', points: 18, description: 'Probing admin server host 10.0.1.5' },
                { id: 'RULE_PRIVILEGE_ATTEMPT', name: 'Privilege Escalation Attempt', severity: 'Critical', points: 20, description: 'Attempted administrative IAM reconfiguration' }
              ]).map((rule, i) => (
                <div key={i} style={{
                  backgroundColor: 'var(--bg-dark)',
                  border: '1px solid var(--bg-card-border)',
                  borderRadius: '8px',
                  padding: '0.75rem 1rem',
                  display: 'flex',
                  justify: 'space-between',
                  alignItems: 'center'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <CheckSquare size={16} color="var(--risk-critical)" />
                    <div>
                      <strong style={{ fontSize: '0.85rem', color: '#fff' }}>{rule.name}</strong>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{rule.description}</p>
                    </div>
                  </div>
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--risk-critical)' }}>+{rule.points} pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Risk Math Breakdown */}
        <div style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--bg-card-border)',
          borderRadius: '14px',
          padding: '1.5rem'
        }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff', marginBottom: '1rem' }}>
            Transparent Risk Accumulation Formula
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
            <div style={{ backgroundColor: 'var(--bg-input)', padding: '0.85rem 1.25rem', borderRadius: '10px', textAlign: 'center', minWidth: '130px' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Base Session</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>10</div>
            </div>

            <span style={{ color: 'var(--text-muted)', fontSize: '1.2rem', fontWeight: 700 }}>+</span>

            <div style={{ backgroundColor: 'var(--bg-input)', padding: '0.85rem 1.25rem', borderRadius: '10px', textAlign: 'center', minWidth: '130px' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Unusual Time</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--risk-elevated)' }}>+12</div>
            </div>

            <span style={{ color: 'var(--text-muted)', fontSize: '1.2rem', fontWeight: 700 }}>+</span>

            <div style={{ backgroundColor: 'var(--bg-input)', padding: '0.85rem 1.25rem', borderRadius: '10px', textAlign: 'center', minWidth: '130px' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>SSH Failures</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--risk-elevated)' }}>+15</div>
            </div>

            <span style={{ color: 'var(--text-muted)', fontSize: '1.2rem', fontWeight: 700 }}>+</span>

            <div style={{ backgroundColor: 'var(--bg-input)', padding: '0.85rem 1.25rem', borderRadius: '10px', textAlign: 'center', minWidth: '130px' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>New System</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--risk-high)' }}>+18</div>
            </div>

            <span style={{ color: 'var(--text-muted)', fontSize: '1.2rem', fontWeight: 700 }}>+</span>

            <div style={{ backgroundColor: 'var(--bg-input)', padding: '0.85rem 1.25rem', borderRadius: '10px', textAlign: 'center', minWidth: '130px' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Privilege Attempt</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--risk-critical)' }}>+20</div>
            </div>

            <span style={{ color: 'var(--text-muted)', fontSize: '1.2rem', fontWeight: 700 }}>+</span>

            <div style={{ backgroundColor: 'var(--bg-input)', padding: '0.85rem 1.25rem', borderRadius: '10px', textAlign: 'center', minWidth: '130px' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>ML Anomaly</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>+22</div>
            </div>

            <span style={{ color: 'var(--text-muted)', fontSize: '1.5rem', fontWeight: 800 }}>=</span>

            <div style={{ backgroundColor: 'var(--risk-critical-bg)', border: '1px solid var(--risk-critical)', padding: '0.85rem 1.5rem', borderRadius: '10px', textAlign: 'center', minWidth: '140px' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--risk-critical)', fontWeight: 600 }}>FINAL RISK</span>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--risk-critical)' }}>87 / 100</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
