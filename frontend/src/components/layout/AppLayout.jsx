import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Briefcase, Menu } from 'lucide-react';
import Sidebar from './Sidebar.jsx';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [sidebarOpen]);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-area">
        <header className="mobile-topbar">
          <div className="brand-mark" style={{ fontSize: '1.05rem' }}>
            <span
              className="brand-icon-tile"
              style={{ width: '2rem', height: '2rem' }}
              aria-hidden="true"
            >
              <Briefcase size={16} />
            </span>
            <span>JobTrack</span>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={sidebarOpen}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </header>

        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
