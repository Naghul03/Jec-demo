import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Zap, Sparkles } from 'lucide-react';
import { simulationAPI } from '../services/api';

export const SimulationControls = ({ onEventTriggered }) => {
  const [isRunning, setIsRunning] = useState(true);
  const [activeScenario, setActiveScenario] = useState('full_attack_story');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const res = await simulationAPI.getStatus();
      setIsRunning(res.data.is_running);
      if (res.data.active_scenario) {
        setActiveScenario(res.data.active_scenario);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePlay = async () => {
    setLoading(true);
    try {
      if (isRunning) {
        await simulationAPI.pause();
        setIsRunning(false);
      } else {
        await simulationAPI.start();
        setIsRunning(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setLoading(true);
    try {
      await simulationAPI.reset();
      setActiveScenario(null);
      if (onEventTriggered) onEventTriggered();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerScenario = async (scName) => {
    setLoading(true);
    try {
      await simulationAPI.triggerScenario(scName);
      setActiveScenario(scName);
      setIsRunning(true);
      if (onEventTriggered) onEventTriggered();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const scenarios = [
    { key: 'full_attack_story', label: '⚡ Full Attack Story Demo', highlighted: true },
    { key: 'normal_activity', label: 'Normal Traffic' },
    { key: 'suspicious_login', label: 'Suspicious Context' },
    { key: 'ssh_escalation', label: 'SSH Failure Escalation' },
    { key: 'privilege_escalation', label: 'Privilege Escalation' },
    { key: 'sensitive_discovery', label: 'Data Discovery' },
  ];

  return (
    <div className="sim-controls-bar">
      <div className="sim-title-group">
        <div style={{
          backgroundColor: 'rgba(56, 189, 248, 0.15)',
          padding: '0.4rem',
          borderRadius: '8px',
          color: 'var(--accent-cyan)'
        }}>
          <Zap size={18} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>Demo Simulation Controller</h3>
            <span style={{ fontSize: '0.7rem', backgroundColor: 'rgba(255,255,255,0.1)', padding: '0.15rem 0.4rem', borderRadius: '4px', color: 'var(--text-secondary)' }}>
              Hackathon Mode
            </span>
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Inject synthetic security telemetry to demonstrate explainable risk escalation & deception triggers.
          </p>
        </div>
      </div>

      <div className="sim-btn-group">
        <button
          onClick={handleTogglePlay}
          disabled={loading}
          className="btn btn-secondary"
          style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
        >
          {isRunning ? <Pause size={14} color="var(--risk-elevated)" /> : <Play size={14} color="var(--risk-normal)" />}
          <span>{isRunning ? 'Pause Stream' : 'Resume Stream'}</span>
        </button>

        <button
          onClick={handleReset}
          disabled={loading}
          className="btn btn-secondary"
          style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
        >
          <RotateCcw size={14} />
          <span>Reset Demo</span>
        </button>

        <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--bg-card-border)', margin: '0 0.25rem' }} />

        {scenarios.map((sc) => (
          <button
            key={sc.key}
            onClick={() => handleTriggerScenario(sc.key)}
            disabled={loading}
            className={`sim-scenario-btn ${activeScenario === sc.key ? 'active' : ''}`}
            style={sc.highlighted ? {
              borderColor: 'var(--accent-cyan)',
              color: activeScenario === sc.key ? '#090d16' : 'var(--accent-cyan)',
              fontWeight: 600
            } : {}}
          >
            {sc.highlighted && <Sparkles size={12} style={{ display: 'inline', marginRight: '4px' }} />}
            {sc.label}
          </button>
        ))}
      </div>
    </div>
  );
};
