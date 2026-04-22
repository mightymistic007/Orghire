import React, { useState } from 'react';
import { Layout, Globe2, Eye, CheckCircle, Save, Settings2, Image as ImageIcon, PaintBucket } from 'lucide-react';

const CareersPage = () => {
  const [theme, setTheme] = useState('dark');
  const [brandColor, setBrandColor] = useState('#6366f1');

  return (
    <div className="page-container" style={{ animation: 'slideUpFade 0.4s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Career Page Builder</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Customize your public-facing jobs portal for external applicants.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-outline"><Eye size={18} /> Preview Portal</button>
          <button className="btn btn-primary"><Save size={18} /> Publish Changes</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        {/* Settings Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
           <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><PaintBucket size={18} /> Brand Identity</h3>
              
              <div className="input-group">
                 <label className="input-label">Company Name</label>
                 <input className="input-field" defaultValue="Orghire Global" />
              </div>
              
              <div className="input-group">
                 <label className="input-label">Hero Tagline</label>
                 <input className="input-field" defaultValue="Join us in building the future of enterprise tech." />
              </div>

              <div className="input-group">
                 <label className="input-label">Primary Brand Color</label>
                 <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <input type="color" value={brandColor} onChange={(e) => setBrandColor(e.target.value)} style={{ width: '50px', height: '40px', padding: '0', background: 'none', border: 'none', cursor: 'pointer' }} />
                    <input className="input-field" value={brandColor} readOnly />
                 </div>
              </div>

              <div className="input-group">
                 <label className="input-label">Portal Theme</label>
                 <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={() => setTheme('dark')} className={`btn ${theme === 'dark' ? 'btn-primary' : 'btn-outline'}`} style={{ flex: 1, border: theme === 'dark' ? 'none' : '1px solid var(--border-color)' }}>Dark</button>
                    <button onClick={() => setTheme('light')} className={`btn ${theme === 'light' ? 'btn-primary' : 'btn-outline'}`} style={{ flex: 1, border: theme === 'light' ? 'none' : '1px solid var(--border-color)', background: theme === 'light' ? 'white' : 'transparent', color: theme === 'light' ? 'black' : 'white' }}>Light</button>
                 </div>
              </div>
           </div>

           <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ImageIcon size={18} /> Media Assets</h3>
              <div style={{ border: '2px dashed var(--border-color)', borderRadius: '12px', padding: '2rem', textAlign: 'center', cursor: 'pointer', transition: 'var(--transition)' }} className="hover-bg">
                 <ImageIcon size={32} color="var(--text-secondary)" style={{ margin: '0 auto 1rem' }} />
                 <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Upload Hero Background</div>
                 <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>SVG, PNG, JPG (max 5MB)</div>
              </div>
           </div>
        </div>

        {/* Live Preview Window */}
        <div className="glass-panel" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
           <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', background: 'var(--surface-secondary)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Globe2 size={16} color="var(--text-secondary)" />
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', flex: 1 }}>careers.orghire.com</span>
              <span className="badge" style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--success)' }}><CheckCircle size={12} style={{ marginRight: '4px' }}/> Live Preview</span>
           </div>
           
           <div style={{ flex: 1, background: theme === 'dark' ? '#0f172a' : '#f8fafc', padding: '3rem', position: 'relative' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: brandColor }}></div>
              <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
                 <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '1rem', color: theme === 'dark' ? 'white' : 'black' }}>Orghire Global</h2>
                 <p style={{ fontSize: '1.2rem', color: theme === 'dark' ? '#94a3b8' : '#64748b', marginBottom: '3rem' }}>Join us in building the future of enterprise tech.</p>

                 <div style={{ textAlign: 'left', background: theme === 'dark' ? '#1e293b' : 'white', padding: '1.5rem', borderRadius: '12px', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, marginBottom: '1rem' }}>
                    <div style={{ fontWeight: '700', fontSize: '1.1rem', marginBottom: '0.5rem', color: theme === 'dark' ? 'white' : 'black' }}>Senior React Developer</div>
                    <div style={{ fontSize: '0.9rem', color: theme === 'dark' ? '#94a3b8' : '#64748b', marginBottom: '1rem' }}>San Francisco, CA • Remote Hybrid</div>
                    <button style={{ background: brandColor, color: 'white', border: 'none', padding: '0.6rem 1.5rem', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>Apply Now</button>
                 </div>
                 
                 <div style={{ textAlign: 'left', background: theme === 'dark' ? '#1e293b' : 'white', padding: '1.5rem', borderRadius: '12px', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}` }}>
                    <div style={{ fontWeight: '700', fontSize: '1.1rem', marginBottom: '0.5rem', color: theme === 'dark' ? 'white' : 'black' }}>Enterprise Account Executive</div>
                    <div style={{ fontSize: '0.9rem', color: theme === 'dark' ? '#94a3b8' : '#64748b', marginBottom: '1rem' }}>London, UK • Full Time</div>
                    <button style={{ background: brandColor, color: 'white', border: 'none', padding: '0.6rem 1.5rem', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>Apply Now</button>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default CareersPage;
