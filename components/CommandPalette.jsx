import React, { useEffect, useState } from 'react';
import { Search, LayoutDashboard, Users, PlusCircle, Settings, X, Terminal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Toggle with Ctrl+K or Cmd+K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      
      // Close on Escape
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const commands = [
    { id: 'dashboard', name: 'Go to Dashboard', icon: <LayoutDashboard size={16} />, action: () => navigate('/') },
    { id: 'talent', name: 'Open Talent Directory', icon: <Users size={16} />, action: () => navigate('/employees') },
    { id: 'add-employee', name: 'Onboard New Employee', icon: <PlusCircle size={16} />, action: () => { navigate('/employees'); setTimeout(() => window.dispatchEvent(new Event('open-add-modal')), 100); } },
    { id: 'settings', name: 'System Settings', icon: <Settings size={16} />, action: () => alert("Settings coming soon") },
  ];

  const filteredCommands = commands.filter((cmd) => cmd.name.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleExecute = (cmd) => {
    cmd.action();
    setIsOpen(false);
    setQuery('');
  };

  const handleListKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredCommands.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[activeIndex]) {
        handleExecute(filteredCommands[activeIndex]);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={() => setIsOpen(false)} style={{ zIndex: 9999, backdropFilter: 'blur(8px)', background: 'rgba(0,0,0,0.6)' }}>
      <div 
        className="modal-content bento-card" 
        style={{ marginTop: '-20vh', width: '500px', padding: '0', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.15)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Search size={20} color="var(--text-secondary)" />
          <input
            autoFocus
            type="text"
            placeholder="Search commands or jump to..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleListKeyDown}
            style={{ width: '100%', background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '1.1rem', outline: 'none' }}
            aria-label="Command palette search input"
          />
          <button className="btn btn-outline" style={{ padding: '4px', border: 'none' }} onClick={() => setIsOpen(false)} aria-label="Close command palette">
            <X size={20} />
          </button>
        </div>

        <div style={{ maxHeight: '300px', overflowY: 'auto', padding: '0.5rem' }}>
          {filteredCommands.length > 0 ? (
            filteredCommands.map((cmd, index) => (
              <div
                key={cmd.id}
                onClick={() => handleExecute(cmd)}
                style={{
                  padding: '0.75rem 1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  background: index === activeIndex ? 'var(--hover-bg)' : 'transparent',
                  color: index === activeIndex ? 'var(--accent-primary)' : 'var(--text-primary)',
                  transition: 'background 0.1s'
                }}
                onMouseEnter={() => setActiveIndex(index)}
              >
                {cmd.icon}
                <span style={{ fontWeight: '500' }}>{cmd.name}</span>
                {index === activeIndex && <Terminal size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
              </div>
            ))
          ) : (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No commands found for "{query}"
            </div>
          )}
        </div>
        <div style={{ padding: '0.75rem', fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'var(--surface-secondary)', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
          <span><kbd style={{ background: 'var(--bg-primary)', padding: '2px 6px', borderRadius: '4px' }}>↑</kbd> <kbd style={{ background: 'var(--bg-primary)', padding: '2px 6px', borderRadius: '4px' }}>↓</kbd> to navigate</span>
          <span><kbd style={{ background: 'var(--bg-primary)', padding: '2px 6px', borderRadius: '4px' }}>Enter</kbd> to select</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
