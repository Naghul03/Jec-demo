import React, { useState, useEffect } from 'react';
import { Activity, Filter, Radio } from 'lucide-react';
import { eventsAPI } from '../services/api';
import { Header } from '../components/Header';
import { SimulationControls } from '../components/SimulationControls';

export const LiveActivity = () => {
  const [events, setEvents] = useState([]);
  const [severityFilter, setSeverityFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const fetchEvents = async () => {
    try {
      const res = await eventsAPI.getEvents(severityFilter, sourceFilter);
      setEvents(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
    const interval = setInterval(fetchEvents, 4000); // 4-second live poll refresh
    return () => clearInterval(interval);
  }, [severityFilter, sourceFilter]);

  const severities = ['All', 'Normal', 'Suspicious', 'High', 'Critical'];
  const sources = ['All', 'Authentication', 'SSH / Syslog', 'Firewall', 'VPN', 'App Audit', 'Cloud IAM'];

  return (
    <div className="main-content">
      <Header
        title="Live Activity Feed"
        subtitle="Real-time security telemetry stream ingested agentlessly across organizational infrastructure"
      />

      <div className="page-wrapper">
        <SimulationControls onEventTriggered={fetchEvents} />

        {/* Filter Controls */}
        <div style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--bg-card-border)',
          borderRadius: '12px',
          padding: '1rem 1.5rem',
          marginBottom: '1.5rem',
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            <Filter size={16} color="var(--accent-cyan)" />
            <span style={{ fontWeight: 600, color: '#fff' }}>Filter Event Stream:</span>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {/* Severity Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Severity:</span>
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                {severities.map((sev) => (
                  <button
                    key={sev}
                    onClick={() => setSeverityFilter(sev)}
                    style={{
                      padding: '0.25rem 0.65rem',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      border: '1px solid',
                      borderColor: severityFilter === sev ? 'var(--accent-cyan)' : 'transparent',
                      backgroundColor: severityFilter === sev ? 'rgba(56, 189, 248, 0.15)' : 'var(--bg-input)',
                      color: severityFilter === sev ? 'var(--accent-cyan)' : 'var(--text-secondary)'
                    }}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            {/* Source Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Telemetry Source:</span>
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                style={{
                  padding: '0.3rem 0.75rem',
                  borderRadius: '6px',
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--bg-card-border)',
                  color: '#fff',
                  fontSize: '0.78rem'
                }}
              >
                {sources.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Telemetry Stream Table */}
        <div className="table-container">
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--bg-card-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Radio size={16} color="var(--risk-normal)" className="animate-pulse" />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>Ingested Event Ticker ({events.length} events)</span>
            </div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Updating continuously via background agentless simulation</span>
          </div>

          <table className="soc-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Session ID</th>
                <th>Source Type</th>
                <th>Event Activity</th>
                <th>Target Resource</th>
                <th>Result</th>
                <th>Severity</th>
                <th>Risk Post-Event</th>
              </tr>
            </thead>
            <tbody>
              {events.map((evt) => (
                <tr key={evt.id}>
                  <td className="mono-text" style={{ color: 'var(--text-muted)' }}>
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="mono-text" style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>
                    Session #{evt.session_id}
                  </td>
                  <td>{evt.source_type}</td>
                  <td style={{ fontWeight: 500 }}>{evt.event_type}</td>
                  <td className="mono-text" style={{ color: 'var(--text-secondary)' }}>{evt.target}</td>
                  <td>
                    <span style={{
                      color: evt.result === 'Success' ? 'var(--risk-normal)' : 'var(--risk-critical)',
                      fontSize: '0.78rem',
                      fontWeight: 600
                    }}>
                      {evt.result}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${evt.severity.toLowerCase()}`}>
                      {evt.severity}
                    </span>
                  </td>
                  <td className="mono-text" style={{ fontWeight: 700, color: evt.risk_after_event >= 80 ? 'var(--risk-critical)' : 'var(--text-primary)' }}>
                    {evt.risk_after_event} / 100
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
