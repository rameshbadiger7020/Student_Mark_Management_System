import React from 'react';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  PlusCircle,
  BarChart3,
  Database,
  Award,
  Layers
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, totalCount = 0 }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Student Marks', icon: Users, badge: totalCount },
    { id: 'add', label: 'Add Student', icon: PlusCircle },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="brand-icon">
          <GraduationCap size={24} />
        </div>
        <div className="brand-text">
          <h1>EduMark Pro</h1>
          <span>Student Management</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={19} />
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span style={{
                  fontSize: '0.72rem',
                  padding: '2px 7px',
                  borderRadius: '10px',
                  background: isActive ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.1)',
                  color: '#FFFFFF',
                  fontWeight: 600
                }}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="system-status">
          <span className="pulse-dot"></span>
          <div>
            <div style={{ color: '#FFFFFF', fontWeight: 600, fontSize: '0.82rem' }}>MySQL Online</div>
            <div style={{ fontSize: '0.72rem', color: '#94A3B8' }}>studentdb @ localhost</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
