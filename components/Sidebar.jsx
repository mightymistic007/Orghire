import React from 'react';
import { NavLink } from 'react-router-dom';
import { Briefcase, Users, Calendar, GitPullRequest, Award, Building2, Contact, CheckSquare, BarChart3, Globe, Layout, ChevronDown } from 'lucide-react';

const Sidebar = () => {
  const menuItems = [
    { title: 'Jobs', icon: <Briefcase size={20} />, path: '/jobs' },
    { title: 'Candidates', icon: <Users size={20} />, path: '/employees' },
    { title: 'Tasks', icon: <CheckSquare size={20} />, path: '/tasks' },
    { title: 'Interviews', icon: <Calendar size={20} />, path: '/interviews' },
    { title: 'Hires', icon: <Award size={20} />, path: '/hires' },
    { title: 'Contacts', icon: <Contact size={20} />, path: '/contacts' },
    { title: 'Pipelines', icon: <GitPullRequest size={20} />, path: '/pipelines', hasDropdown: true },
    { title: 'Companies', icon: <Building2 size={20} />, path: '/companies' },
    { title: 'Reports', icon: <BarChart3 size={20} />, path: '/reports' },
  ];

  return (
    <aside className="glass-panel" style={{ 
      width: '260px', 
      height: 'calc(100vh - 85px)', 
      position: 'fixed', 
      left: '0', 
      top: '85px', 
      display: 'flex', 
      flexDirection: 'column', 
      padding: '1.5rem 1rem', 
      gap: '0.4rem', 
      zIndex: 40, 
      borderRight: '1px solid var(--border-color)', 
      borderRadius: '0', 
      overflowY: 'auto',
      background: 'var(--sidebar-bg)'
    }}>
      {menuItems.map((item, idx) => (
        <div key={idx}>
          <NavLink 
            to={item.path} 
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', borderRadius: '10px', textDecoration: 'none', color: 'var(--text-secondary)', transition: 'all 0.2s ease', position: 'relative' }}
          >
            {item.icon}
            <span style={{ fontWeight: 500, fontSize: '0.95rem' }}>{item.title}</span>
            {item.hasDropdown && <ChevronDown size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
          </NavLink>
        </div>
      ))}
    </aside>
  );
};

export default Sidebar;
