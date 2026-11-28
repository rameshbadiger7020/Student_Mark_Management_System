import React from 'react';
import { Database, Plus, RefreshCw, UserCheck } from 'lucide-react';

export default function TopNavbar({ activeTab, onOpenAddModal, onRefresh, loading }) {
  const getBreadcrumbTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return { title: 'Executive Overview', subtitle: 'Academic metrics & real-time MySQL analytics' };
      case 'students':
        return { title: 'Student Database', subtitle: 'Manage student marks, grades, and records' };
      case 'add':
        return { title: 'Add New Record', subtitle: 'Submit verified student mark to database' };
      case 'reports':
        return { title: 'Academic Reports & Analytics', subtitle: 'Performance thresholds, subjects & top scorers' };
      default:
        return { title: 'Student Mark Management', subtitle: 'Connected to MySQL studentdb' };
    }
  };

  const { title, subtitle } = getBreadcrumbTitle();

  return (
    <header className="top-navbar">
      <div className="nav-breadcrumb">
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>

      <div className="top-nav-actions">
        <button
          className="btn btn-secondary btn-sm"
          onClick={onRefresh}
          title="Refresh Data from MySQL"
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? 'spinner' : ''} />
          <span>Refresh</span>
        </button>

        <span className="badge-connected">
          <Database size={14} color="#059669" />
          <span>studentdb: 3306/3307</span>
        </span>

        <button
          className="btn btn-primary btn-sm"
          onClick={onOpenAddModal}
        >
          <Plus size={16} />
          <span>Add Student</span>
        </button>

        <div className="user-profile-badge">
          <div className="user-avatar">
            AD
          </div>
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>Administrator</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Faculty Role</div>
          </div>
        </div>
      </div>
    </header>
  );
}
