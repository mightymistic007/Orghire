import React, { useState } from 'react';
import { Building2, Search, Plus, MapPin, Users, Briefcase, ChevronRight, Activity, TrendingUp } from 'lucide-react';

const Companies = () => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const mockCompanies = [
    { id: 1, name: 'Google', industry: 'Technology', location: 'Mountain View, CA', activeJobs: 12, placements: 45, revenue: '£125,000', status: 'Enterprise Client' },
    { id: 2, name: 'Apple', industry: 'Consumer Electronics', location: 'Cupertino, CA', activeJobs: 8, placements: 22, revenue: '£95,000', status: 'Active' },
    { id: 3, name: 'Meta', industry: 'Social Media', location: 'Menlo Park, CA', activeJobs: 15, placements: 89, revenue: '£210,000', status: 'Enterprise Client' },
    { id: 4, name: 'Stripe', industry: 'Fintech', location: 'San Francisco, CA', activeJobs: 5, placements: 14, revenue: '£55,000', status: 'Active' },
    { id: 5, name: 'Airbnb', industry: 'Hospitality', location: 'San Francisco, CA', activeJobs: 3, placements: 8, revenue: '£30,000', status: 'Lead' },
  ];

  return (
    <div className="page-container" style={{ animation: 'slideUpFade 0.4s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Client Companies</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your agency clients, track revenue, and monitor live requisitions.</p>
        </div>
        <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={18} /> Add New Client
        </button>
      </div>

      {/* KPI Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
         <div className="glass-panel" style={{ padding: '1.5rem', borderTop: '3px solid var(--accent-primary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
               <Building2 color="var(--accent-primary)" />
               <span style={{ fontSize: '0.8rem', color: 'var(--success)' }}>Active</span>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '800' }}>48</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Total Managed Clients</div>
         </div>
         <div className="glass-panel" style={{ padding: '1.5rem', borderTop: '3px solid #10b981' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
               <Briefcase color="#10b981" />
               <span style={{ fontSize: '0.8rem', color: 'var(--success)' }}>+12 This Week</span>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '800' }}>142</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Open Requisitions (Jobs)</div>
         </div>
         <div className="glass-panel" style={{ padding: '1.5rem', borderTop: '3px solid #f59e0b' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
               <Users color="#f59e0b" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '800' }}>850+</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Talent Placed</div>
         </div>
         <div className="glass-panel" style={{ padding: '1.5rem', borderTop: '3px solid #8b5cf6' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
               <TrendingUp color="#8b5cf6" />
               <span style={{ fontSize: '0.8rem', color: 'var(--success)' }}>↑ 24% YTD</span>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '800' }}>£1.2M</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Agency Billing YTD</div>
         </div>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div className="search-bar" style={{ width: '300px' }}>
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search companies or industries..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
          {mockCompanies.map(company => (
            <div key={company.id} className="bento-card" style={{ padding: '1.5rem', border: '1px solid var(--border-color)', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, right: 0, padding: '0.5rem 1rem', background: company.status === 'Enterprise Client' ? 'rgba(99,102,241,0.1)' : 'rgba(16,185,129,0.1)', color: company.status === 'Enterprise Client' ? 'var(--accent-primary)' : 'var(--success)', fontSize: '0.7rem', fontWeight: '700', borderBottomLeftRadius: '12px' }}>
                {company.status}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'var(--surface-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                  {company.name.charAt(0)}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{company.name}</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                     <MapPin size={12} /> {company.location}
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <span className="badge" style={{ background: 'var(--hover-bg)' }}>{company.industry}</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', padding: '1rem', background: 'var(--surface-secondary)', borderRadius: '8px', marginBottom: '1.5rem' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Live Roles</div>
                  <div style={{ fontWeight: '700', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Briefcase size={14} /> {company.activeJobs} Jobs</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Total Billings</div>
                  <div style={{ fontWeight: '700', color: 'var(--success)' }}>{company.revenue}</div>
                </div>
              </div>

              <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'space-between' }}>
                Client Portal <ChevronRight size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Companies;
