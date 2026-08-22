import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, AlertTriangle, ShieldCheck, Activity, Eye, ShieldAlert, ArrowUpRight, Zap } from 'lucide-react';
import { dashboardAPI } from '../services/api';
import { Header } from '../components/Header';
import { SimulationControls } from '../components/SimulationControls';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const Overview = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      const res = await dashboardAPI.getOverview();
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const chartData = [
    { time: '09:00', events: 12 },
    { time: '09:05', events: 19 },
    { time: '09:10', events: 34 },
    { time: '09:15', events: 28 },
    { time: '09:20', events: 45 },
    { time: '09:25', events: 62 },
  ];

  if (loading) {
    return (
      <div className="page-wrapper" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading SOC Platform Telemetry...</p>
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const critSession = data?.critical_session;
  const recentEvents = data?.recent_activity || [];

  return (
    <div className="main-content">
      <Header
        title="Good morning, SOC Admin"
        subtitle="Your environment is being monitored continuously through connected agentless security telemetry."
      />

      <div className="page-wrapper">
        {/* Simulation Controls Component */}
        <SimulationControls onEventTriggered={loadData} />

        {/* Top Summary Metrics */}
        <div className="grid-metrics">
          <div className="stat-card">
            <div className="stat-header">
              <span>Active Monitored Sessions</span>
              <Users size={18} color="var(--accent-cyan)" />
            </div>
            <div className="stat-value" style={{ color: '#fff' }}>{metrics.total_active_sessions || 4}</div>
            <div className="stat-footer">Session-based threat isolation active</div>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <span>Normal Operations</span>
              <ShieldCheck size={18} color="var(--risk-normal)" />
            </div>
            <div className="stat-value" style={{ color: 'var(--risk-normal)' }}>{metrics.normal_sessions || 2}</div>
            <div className="stat-footer">Behavior within standard baselines</div>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <span>Under Observation</span>
              <Eye size={18} color="var(--risk-elevated)" />
            </div>
            <div className="stat-value" style={{ color: 'var(--risk-elevated)' }}>{metrics.elevated_sessions || 1}</div>
            <div className="stat-footer">Enhanced anomaly monitoring</div>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <span>Critical / High Risk</span>
              <AlertTriangle size={18} color="var(--risk-critical)" />
            </div>
            <div className="stat-value" style={{ color: 'var(--risk-critical)' }}>{metrics.critical_sessions || 1}</div>
            <div className="stat-footer">Deception & containment eligible</div>
          </div>
        </div>

        {/* Main Grid: Critical Session Spotlight & System Volume Chart */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '1.5rem', marginBottom: '1.75rem' }}>
          
          {/* Critical Session Card */}
          {critSession && (
            <div style={{
              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.08), rgba(17, 24, 39, 0.95))',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: '14px',
              padding: '1.5rem',
              boxShadow: 'var(--glow-red)',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span className="badge badge-critical">CRITICAL SESSION ALERT</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Session ID: <strong style={{ color: '#fff' }}>{critSession.session_id}</strong></span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '1.25rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>{critSession.user_token} ({critSession.display_name})</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{critSession.role}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--risk-critical)', lineHeight: 1 }}>
                    {critSession.risk_score} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ 100</span>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--risk-critical)', fontWeight: 600 }}>Dynamic Risk Score</span>
                </div>
              </div>

              <div style={{
                backgroundColor: 'rgba(0,0,0,0.4)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px',
                padding: '0.85rem 1rem',
                marginBottom: '1.25rem',
                display: 'flex',
                justify: 'space-between'
              }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Probable Threat Intent</span>
                  <strong style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)' }}>{critSession.probable_intent}</strong>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Threat Confidence</span>
                  <strong style={{ fontSize: '0.9rem', color: 'var(--risk-critical)' }}>{(critSession.threat_confidence * 100).toFixed(0)}%</strong>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  onClick={() => navigate(`/sessions?id=${critSession.session_id}`)}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  <span>View Investigation</span>
                  <ArrowUpRight size={16} />
                </button>
                <button
                  onClick={() => navigate(`/sessions?id=${critSession.session_id}&action=contain`)}
                  className="btn btn-danger"
                  style={{ flex: 1 }}
                >
                  <span>Containment Options</span>
                </button>
              </div>
            </div>
          )}

          {/* Activity Volume Chart */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--bg-card-border)',
            borderRadius: '14px',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            justify: 'space-between'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>Agentless Event Stream Volume</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Normalized telemetry events ingested over time</p>
              </div>
              <Activity size={20} color="var(--accent-cyan)" />
            </div>

            <div style={{ height: '180px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorEvents" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#1e293b', color: '#fff', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="events" stroke="#38bdf8" strokeWidth={2} fillOpacity={1} fill="url(#colorEvents)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Live Threat Activity Feed Table */}
        <div className="table-container">
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--bg-card-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>Live Telemetry Event Stream</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Real-time events ingested from organizational auth, SSH, VPN, and firewall gateways</p>
            </div>
            <button onClick={() => navigate('/live-activity')} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}>
              View All Live Events
            </button>
          </div>

          <table className="soc-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>User Token</th>
                <th>Session</th>
                <th>Source</th>
                <th>Activity Event</th>
                <th>Target</th>
                <th>Severity</th>
              </tr>
            </thead>
            <tbody>
              {recentEvents.map((evt) => (
                <tr key={evt.id}>
                  <td className="mono-text" style={{ color: 'var(--text-muted)' }}>
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>{evt.user_token}</td>
                  <td className="mono-text">{evt.session_id}</td>
                  <td>{evt.source_type}</td>
                  <td>{evt.activity}</td>
                  <td className="mono-text" style={{ color: 'var(--text-secondary)' }}>{evt.target}</td>
                  <td>
                    <span className={`badge badge-${evt.severity.toLowerCase()}`}>
                      {evt.severity}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
