import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Shield, 
  Activity, 
  Users, 
  BrainCircuit, 
  Target, 
  AlertTriangle, 
  Server, 
  UserCheck, 
  FileText, 
  Settings, 
  LogOut 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'Overview', icon: Shield },
    { path: '/live-activity', label: 'Live Activity', icon: Activity },
    { path: '/sessions', label: 'Sessions', icon: Users },
    { path: '/risk-analysis', label: 'Risk Analysis', icon: BrainCircuit },
    { path: '/deception-center', label: 'Deception Center', icon: Target },
    { path: '/incidents', label: 'Incidents', icon: AlertTriangle },
    { path: '/agentless-sources', label: 'Agentless Sources', icon: Server },
    { path: '/employee-baselines', label: 'Employee Baselines', icon: UserCheck },
    { path: '/reports', label: 'Reports', icon: FileText },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside style={{
      width: '260px',
      backgroundColor: 'var(--bg-sidebar)',
      borderRight: '1px solid var(--bg-card-border)',
      display: 'flex',
      flexDirection: 'column',
      justify: 'space-between',
      height: '100vh',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div>
        {/* Brand Header */}
        <div style={{
          padding: '1.5rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          borderBottom: '1px solid var(--bg-card-border)'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #38bdf8, #3b82f6)',
            padding: '0.5rem',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 12px rgba(56, 189, 248, 0.4)'
          }}>
            <Shield size={22} color="#090d16" strokeWidth={2.5} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.02em', color: '#fff' }}>
              SENTINEL
            </h2>
            <span style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>
              AGENTLESS SOC PLATFORM
            </span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav style={{ padding: '1rem 0.75rem' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? '#fff' : 'var(--text-secondary)',
                  backgroundColor: isActive ? 'rgba(56, 189, 248, 0.12)' : 'transparent',
                  borderLeft: isActive ? '3px solid var(--accent-cyan)' : '3px solid transparent',
                  marginBottom: '0.25rem',
                  transition: 'all 0.15s ease'
                })}
              >
                <Icon size={18} color={item.path === window.location.pathname ? 'var(--accent-cyan)' : 'var(--text-muted)'} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Admin User Footer */}
      <div style={{
        padding: '1rem 1.25rem',
        borderTop: '1px solid var(--bg-card-border)',
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justify: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: 'var(--bg-input)',
            border: '1px solid var(--accent-cyan)',
            display: 'flex',
            alignItems: 'center',
            justify: 'center',
            fontSize: '0.82rem',
            fontWeight: 700,
            color: 'var(--accent-cyan)'
          }}>
            {user?.username ? user.username.charAt(0).toUpperCase() : 'A'}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <p style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
              {user?.username || 'admin@sentinel.local'}
            </p>
            <span style={{ fontSize: '0.72rem', color: 'var(--risk-normal)' }}>SOC Admin</span>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          title="Logout" 
          style={{
            padding: '0.4rem',
            borderRadius: '6px',
            color: 'var(--text-muted)',
            transition: 'color 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = 'var(--risk-critical)'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
        >
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
};
