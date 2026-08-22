import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/Sidebar';

import { Login } from './pages/Login';
import { Overview } from './pages/Overview';
import { LiveActivity } from './pages/LiveActivity';
import { Sessions } from './pages/Sessions';
import { RiskAnalysis } from './pages/RiskAnalysis';
import { DeceptionCenter } from './pages/DeceptionCenter';
import { Incidents } from './pages/Incidents';
import { AgentlessSources } from './pages/AgentlessSources';
import { EmployeeBaselines } from './pages/EmployeeBaselines';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';

const ProtectedLayout = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--bg-dark)', color: 'var(--text-secondary)' }}>
        Authenticating SOC Admin...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-container">
      <Sidebar />
      {children}
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={<ProtectedLayout><Overview /></ProtectedLayout>} />
          <Route path="/live-activity" element={<ProtectedLayout><LiveActivity /></ProtectedLayout>} />
          <Route path="/sessions" element={<ProtectedLayout><Sessions /></ProtectedLayout>} />
          <Route path="/risk-analysis" element={<ProtectedLayout><RiskAnalysis /></ProtectedLayout>} />
          <Route path="/deception-center" element={<ProtectedLayout><DeceptionCenter /></ProtectedLayout>} />
          <Route path="/incidents" element={<ProtectedLayout><Incidents /></ProtectedLayout>} />
          <Route path="/agentless-sources" element={<ProtectedLayout><AgentlessSources /></ProtectedLayout>} />
          <Route path="/employee-baselines" element={<ProtectedLayout><EmployeeBaselines /></ProtectedLayout>} />
          <Route path="/reports" element={<ProtectedLayout><Reports /></ProtectedLayout>} />
          <Route path="/settings" element={<ProtectedLayout><Settings /></ProtectedLayout>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
