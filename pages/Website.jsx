import React, { useState } from 'react';
import { Globe, Search, Shield, Save, Link as LinkIcon, BarChart } from 'lucide-react';

const Website = () => {
  return (
    <div className="page-container" style={{ animation: 'slideUpFade 0.4s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Public Site Configuration</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your global SEO, custom domains, and marketing tags.</p>
        </div>
        <button className="btn btn-primary"><Save size={18} /> Update Configuration</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
         <div className="glass-panel" style={{ padding: '2rem', gridColumn: 'span 2' }}>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Search size={18} /> Search Engine Optimization (SEO)</h3>
            
            <div className="input-group">
               <label className="input-label">Global Meta Title</label>
               <input className="input-field" defaultValue="Orghire | Global Talent Solutions & ATS" />
               <small style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', display: 'block' }}>55/60 characters recommended.</small>
            </div>
            
            <div className="input-group">
               <label className="input-label">Meta Description</label>
               <textarea className="input-field" style={{ height: '100px', resize: 'none' }} defaultValue="The world's leading applicant tracking system and talent sourcing platform. Hire faster, source smarter, and scale your technical teams with Orghire." />
            </div>

            <div className="input-group">
               <label className="input-label">Social Share Image (OG:Image)</label>
               <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ width: '120px', height: '60px', borderRadius: '8px', background: 'var(--surface-secondary)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>1200x630</div>
                  <button className="btn btn-outline" style={{ fontSize: '0.85rem' }}>Upload Image</button>
               </div>
            </div>
         </div>

         <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="glass-panel" style={{ padding: '2rem' }}>
               <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><LinkIcon size={18} /> Domain Mapping</h3>
               <div className="input-group" style={{ marginBottom: '1rem' }}>
                  <label className="input-label">Custom Domain</label>
                  <input className="input-field" defaultValue="www.orghire.com" />
               </div>
               <div style={{ padding: '1rem', background: 'rgba(16,185,129,0.1)', borderRadius: '8px', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <Shield size={16} color="var(--success)" />
                  <span style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: '600' }}>SSL Certificate Active</span>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', width: '100%' }}>Managed by Cloudflare</div>
               </div>
            </div>

            <div className="glass-panel" style={{ padding: '2rem' }}>
               <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><BarChart size={18} /> Marketing Scripts</h3>
               <div className="input-group" style={{ marginBottom: '1rem' }}>
                  <label className="input-label">Google Analytics ID</label>
                  <input className="input-field" defaultValue="G-A1B2C3D4E5" />
               </div>
               <div className="input-group" style={{ marginBottom: 0 }}>
                  <label className="input-label">Meta Pixel ID</label>
                  <input className="input-field" placeholder="123456789012345" />
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default Website;
