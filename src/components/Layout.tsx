import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [, setMobileOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };
  const initial = (user?.userId as string)?.charAt(0)?.toUpperCase() || 'A';

  const navItems = [
    {
      label: 'Dashboard', path: '/dashboard',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
    },
    {
      label: 'Test Creation', path: '/tests/create',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 12h6M9 16h6M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-5-5z"/><polyline points="13 3 13 8 18 8"/></svg>,
    },
    {
      label: 'Test Tracking', path: '/dashboard',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
    },
  ];

  const getBreadcrumb = () => {
    const p = location.pathname;
    if (p === '/dashboard') return ['Dashboard'];
    if (p.includes('/create')) return ['Test Creation', 'Create Test', 'Chapter Wise'];
    if (p.includes('/edit')) return ['Test Creation', 'Edit Test'];
    if (p.includes('/questions')) return ['Test Creation', 'Create Test', 'Chapter Wise'];
    if (p.includes('/preview')) return ['Test Creation', 'Create Test', 'Chapter Wise'];
    return ['Dashboard'];
  };

  const crumbs = getBreadcrumb();

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="sidebar-logo-text">Prep<span>route</span></span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.label}
              className={`sidebar-nav-item ${location.pathname === item.path || (item.path === '/tests/create' && location.pathname.startsWith('/tests')) ? 'active' : ''}`}
              onClick={() => { navigate(item.path); setMobileOpen(false); }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="sidebar-nav-item" onClick={handleLogout} style={{ width: '100%' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Logout
          </button>
        </div>
      </aside>

      {/* Topbar */}
      <header className="topbar">
        <div className="topbar-breadcrumb">
          {crumbs.map((c, i) => (
            <span key={i}>
              {c}
              {i < crumbs.length - 1 && <span style={{ margin: '0 4px', color: '#ccc' }}>/</span>}
            </span>
          ))}
        </div>
        <div className="topbar-right">
          <button className="topbar-bell">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          </button>
          <div className="topbar-user">
            <div className="topbar-avatar">{initial}</div>
            <div className="topbar-user-info">
              <div className="topbar-user-name">{(user?.userId as string) || 'Admin'}</div>
              <div className="topbar-user-role">Admin</div>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ba3bf" strokeWidth="2" strokeLinecap="round"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
