import React, { useState, useEffect } from 'react';
import { FileText, Download, Printer, ShieldCheck } from 'lucide-react';
import { reportsAPI } from '../services/api';
import { Header } from '../components/Header';

export const Reports = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsAPI.generateReport('S-102').then((res) => {
      setReport(res.data);
      setLoading(false);
    });
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="main-content">
      <Header
        title="Incident Audit & Executive Reports"
        subtitle="Generate exportable compliance reports with complete evidence chain"
      />

      <div className="page-wrapper">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>Generated Incident Report: S-102</h2>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button onClick={handlePrint} className="btn btn-secondary">
              <Printer size={16} />
              <span>Print / Export PDF</span>
            </button>
          </div>
        </div>

        {report && (
          <div style={{
            backgroundColor: '#fff',
            color: '#0f172a',
            borderRadius: '12px',
            padding: '2.5rem',
            boxShadow: 'var(--shadow-lg)',
            maxWidth: '900px',
            margin: '0 auto',
            fontFamily: 'Inter, sans-serif'
          }}>
            {/* Report Header */}
            <div style={{ borderBottom: '2px solid #0f172a', paddingBottom: '1rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>SENTINEL CYBERSECURITY PLATFORM</h1>
                <p style={{ fontSize: '0.85rem', color: '#475569' }}>{report.report_metadata?.classification}</p>
              </div>
              <div style={{ textAlign: 'right', fontSize: '0.8rem', color: '#475569' }}>
                <p>Report ID: <strong>{report.report_metadata?.report_id}</strong></p>
                <p>Generated: {report.report_metadata?.generated_at}</p>
              </div>
            </div>

            {/* Executive Summary */}
            <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1.25rem', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem' }}>Executive Threat Summary</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.85rem' }}>
                <div>
                  <p>Target Session: <strong>{report.session_summary?.session_id}</strong></p>
                  <p>User Identity Token: <strong>{report.session_summary?.pseudonymized_identity}</strong></p>
                  <p>Employee Role: <strong>{report.session_summary?.employee_role}</strong></p>
                </div>
                <div>
                  <p>Final Risk Score: <strong style={{ color: '#ef4444' }}>{report.session_summary?.final_risk_score} / 100</strong></p>
                  <p>Threat Confidence: <strong style={{ color: '#ef4444' }}>{report.session_summary?.overall_threat_confidence}</strong></p>
                  <p>Probable Intent: <strong>{report.probable_threat_intent}</strong></p>
                </div>
              </div>
            </div>

            {/* Evidence Table */}
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem' }}>Security Telemetry Event Log</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', marginBottom: '1.5rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f1f5f9', textTransform: 'uppercase', fontSize: '0.75rem' }}>
                  <th style={{ padding: '0.5rem', textAlign: 'left', border: '1px solid #cbd5e1' }}>Time</th>
                  <th style={{ padding: '0.5rem', textAlign: 'left', border: '1px solid #cbd5e1' }}>Source</th>
                  <th style={{ padding: '0.5rem', textAlign: 'left', border: '1px solid #cbd5e1' }}>Event</th>
                  <th style={{ padding: '0.5rem', textAlign: 'left', border: '1px solid #cbd5e1' }}>Target</th>
                  <th style={{ padding: '0.5rem', textAlign: 'left', border: '1px solid #cbd5e1' }}>Severity</th>
                </tr>
              </thead>
              <tbody>
                {(report.event_timeline || []).map((e, idx) => (
                  <tr key={idx}>
                    <td style={{ padding: '0.5rem', border: '1px solid #e2e8f0' }}>{e.time}</td>
                    <td style={{ padding: '0.5rem', border: '1px solid #e2e8f0' }}>{e.source}</td>
                    <td style={{ padding: '0.5rem', border: '1px solid #e2e8f0' }}>{e.activity}</td>
                    <td style={{ padding: '0.5rem', border: '1px solid #e2e8f0' }}>{e.target}</td>
                    <td style={{ padding: '0.5rem', border: '1px solid #e2e8f0', fontWeight: 700, color: e.severity === 'Critical' ? '#ef4444' : '#0f172a' }}>{e.severity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
