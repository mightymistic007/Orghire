import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, Sun, Moon, LogOut } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import RecruitmentSourcing from './pages/RecruitmentSourcing';
import Jobs from './pages/Jobs';
import Interviews from './pages/Interviews';
import Pipelines from './pages/Pipelines';
import Hires from './pages/Hires';
import Tasks from './pages/Tasks';
import Contacts from './pages/Contacts';
import Companies from './pages/Companies';
import Reports from './pages/Reports';
import { useAuth } from './context/AuthContext';
import { AuthModals } from './components/AuthModals';
import CommandPalette from './components/CommandPalette';
import Sidebar from './components/Sidebar';

function App() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [vaultMode, setVaultMode] = useState(false);
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: 'signin' });
  const { user, isAuthenticated, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);


  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Global Auth Modal Listener
  useEffect(() => {
    const handleOpenSignup = () => setAuthModal({ isOpen: true, mode: 'signup' });
    window.addEventListener('open-signup-modal', handleOpenSignup);
    return () => window.removeEventListener('open-signup-modal', handleOpenSignup);
  }, []);

  const location = useLocation();
  useEffect(() => {
    setAuthModal(prev => ({ ...prev, isOpen: false }));
  }, [location.pathname]);

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  // --- Layout Helper for Authenticated Users (Admin Console) ---
  const renderAuthLayout = () => (
    <div className="admin-console" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-main)' }}>
      {/* Master Top Header (Full Width) */}
      <header style={{ 
        height: '85px', 
        width: '100%', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '0 2rem',
        borderBottom: '1px solid var(--border-color)',
        background: 'var(--surface-primary)',
        backdropFilter: 'blur(15px)',
        zIndex: 100,
        position: 'fixed',
        top: 0,
        left: 0
      }}>
        {/* Left: Brand Identity */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img src="/logo.png" alt="Orghire" style={{ width: '42px', height: '42px', marginRight: '0.8rem' }} />
          <span style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-primary)', letterSpacing: '-0.04em' }}>Orghire</span>
        </div>

        {/* Right: User Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setShowDropdown(!showDropdown)}
              style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-start), var(--accent-end))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', border: 'none', cursor: 'pointer', boxShadow: '0 4px 12px var(--accent-glow)' }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </button>
            {showDropdown && (
              <div className="glass-card" style={{ position: 'absolute', top: '55px', right: '0', width: '220px', display: 'flex', flexDirection: 'column', gap: '0.4rem', padding: '1rem', zIndex: 60 }}>
                <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.6rem', marginBottom: '0.6rem' }}>
                  <div style={{ fontWeight: '700' }}>{user?.name}</div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>{user?.position}</div>
                </div>
                <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'flex-start', border: 'none', padding: '0.6rem' }}>Profile Settings</button>
                <button className="btn btn-danger" style={{ width: '100%', justifyContent: 'flex-start', border: 'none', padding: '0.6rem' }} onClick={() => { logout(); setShowDropdown(false); navigate('/sourcing'); }}>
                  <LogOut size={16} /> End Session
                </button>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: vaultMode ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-main)', padding: '0.4rem 1rem', borderRadius: '20px', border: vaultMode ? '1px solid var(--success)' : '1px solid var(--border-color)', transition: 'all 0.3s ease' }}>
             {vaultMode ? <ShieldCheck size={16} color="var(--success)" /> : <ShieldAlert size={16} color="var(--text-secondary)" />}
             <span style={{ fontSize: '0.8rem', fontWeight: '700', color: vaultMode ? 'var(--success)' : 'var(--text-secondary)' }}>{vaultMode ? 'VAULT ACTIVE' : 'CLOUD SYNC'}</span>
             <label className="switch" style={{ margin: '0 0 0 0.5rem' }}>
                <input type="checkbox" checked={vaultMode} onChange={() => setVaultMode(!vaultMode)} />
                <span className="slider round"></span>
             </label>
          </div>
          <button className="btn btn-outline" onClick={toggleTheme} style={{ padding: '0.7rem', borderRadius: '50%', border: 'none', background: 'var(--hover-bg)' }}>
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, marginTop: '85px' }}>
        {/* Fixed Sidebar */}
        <Sidebar theme={theme} />
        
        {/* Master Workspace Console */}
        <main className="main-content" style={{ 
          marginLeft: '260px', 
          transition: 'margin-left 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          width: 'calc(100% - 260px)',
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          padding: '0' 
        }}>
          {/* Dynamic Viewport */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/sourcing" element={<RecruitmentSourcing />} />
              <Route path="/employees" element={<Employees />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/interviews" element={<Interviews />} />
              <Route path="/pipelines" element={<Pipelines />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/hires" element={<Hires />} />
              <Route path="/contacts" element={<Contacts />} />
              <Route path="/companies" element={<Companies />} />
              <Route path="/reports" element={<Reports />} />
            </Routes>
          </div>
        </main>
      </div>
      <CommandPalette />
    </div>
  );

  // --- Layout Helper for Visitors (Storefront) ---
  const renderGuestLayout = () => (
    <div className="guest-portal" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-main)' }}>
      {/* Premium Sticky Navbar */}
      <nav className="top-navbar" style={{ 
        padding: '0 4rem', 
        height: '100px', 
        borderBottom: '1px solid var(--border-color)', 
        backdropFilter: 'blur(25px)', 
        zIndex: 100, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        position: 'sticky', 
        top: 0, 
        background: theme === 'dark' ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.85)',
        boxShadow: theme === 'light' ? '0 4px 20px rgba(0,0,0,0.03)' : 'none'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '3.5rem' }}>
          <div className="sidebar-logo" style={{ marginBottom: 0, color: 'var(--text-primary)' }}>
            <img src="/logo.png" alt="Orghire" style={{ width: '48px', height: '48px' }} />
            <span style={{ fontSize: '2rem', fontWeight: '800' }}>Orghire</span>
          </div>
          <div style={{ display: 'flex', gap: '2.5rem' }}>
            <NavLink to="/sourcing" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>Solutions</NavLink>
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>Insights</NavLink>
            <NavLink to="/employees" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>Talent Pool</NavLink>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
           <button className="btn btn-outline" onClick={() => setAuthModal({ isOpen: true, mode: 'signin' })} style={{ border: 'none', fontWeight: '600', color: 'var(--text-primary)' }}>Login</button>
           <button className="btn btn-primary" onClick={() => setAuthModal({ isOpen: true, mode: 'signup' })} style={{ borderRadius: '50px', padding: '0.7rem 2rem', fontWeight: '700', boxShadow: '0 6px 20px var(--accent-glow)' }}>Get Started</button>
           <button className="btn btn-outline" onClick={toggleTheme} style={{ padding: '0.7rem', borderRadius: '50%', border: 'none', background: 'var(--hover-bg)' }}>
             {theme === 'dark' ? <Sun size={22} color="var(--text-primary)" /> : <Moon size={22} color="var(--text-primary)" />}
           </button>
        </div>
      </nav>

      {/* Centered Content Container */}
      <main style={{ 
        flex: 1, 
        padding: '0', 
        width: '100%', 
        maxWidth: '1600px', 
        margin: '0 auto', 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center' 
      }}>
        <div style={{ width: '100%', padding: '4rem 2rem' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/sourcing" element={<RecruitmentSourcing />} />
            <Route path="/employees" element={<Employees />} />
          </Routes>
        </div>
      </main>

      <AuthModals 
        isOpen={authModal.isOpen} 
        mode={authModal.mode} 
        onClose={() => setAuthModal({ ...authModal, isOpen: false })} 
        switchMode={() => setAuthModal({ ...authModal, mode: authModal.mode === 'signup' ? 'signin' : 'signup' })}
      />
    </div>
  );

  return isAuthenticated ? renderAuthLayout() : renderGuestLayout();
}

export default App;
