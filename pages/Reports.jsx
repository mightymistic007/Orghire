import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, Clock, Target, ArrowUpRight } from 'lucide-react';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6'];

const Reports = () => {

  const pipelineData = [
    { name: 'Sourced', count: 450 },
    { name: 'Applied', count: 320 },
    { name: 'Task', count: 150 },
    { name: 'Interview', count: 85 },
    { name: 'Offer', count: 35 },
    { name: 'Hired', count: 28 },
  ];

  const sourceData = [
    { name: 'LinkedIn', value: 45 },
    { name: 'Direct', value: 25 },
    { name: 'Referral', value: 15 },
    { name: 'Agency', value: 10 },
    { name: 'Other', value: 5 },
  ];

  const velocityData = [
    { month: 'Jan', days: 42 },
    { month: 'Feb', days: 38 },
    { month: 'Mar', days: 35 },
    { month: 'Apr', days: 31 },
    { month: 'May', days: 28 },
    { month: 'Jun', days: 24 },
  ];

  return (
    <div className="page-container" style={{ animation: 'slideUpFade 0.4s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Reporting Engine</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Analyze recruitment velocity, conversion rates, and sourcing channels.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <select className="input-field" style={{ width: '150px' }}>
             <option>Last 30 Days</option>
             <option>This Quarter</option>
             <option>Year to Date</option>
          </select>
          <button className="btn btn-primary">Export PDF</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
         <div className="bento-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
               <span>Time to Hire</span>
               <Clock size={16} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '800' }}>24 <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Days</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--success)' }}>
               <ArrowUpRight size={14} /> 15% Faster
            </div>
         </div>
         <div className="bento-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
               <span>Offer Acceptance</span>
               <Target size={16} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '800' }}>82<span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 500 }}>%</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--success)' }}>
               <ArrowUpRight size={14} /> 4.2% Increase
            </div>
         </div>
         <div className="bento-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
               <span>Cost per Hire</span>
               <TrendingUp size={16} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '800' }}>£4,250</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--danger)' }}>
               <ArrowUpRight size={14} style={{ transform: 'rotate(90deg)' }} /> 2% Increase
            </div>
         </div>
         <div className="bento-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
               <span>Active Candidates</span>
               <Users size={16} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '800' }}>1,248</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
               Across 142 Jobs
            </div>
         </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
         <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '2rem' }}>Pipeline Conversion Funnel</h3>
            <div style={{ height: '300px', width: '100%' }}>
               <ResponsiveContainer>
                  <BarChart data={pipelineData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                     <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)' }} />
                     <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)' }} />
                     <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ background: 'var(--surface-primary)', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                     <Bar dataKey="count" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>
         <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '2rem' }}>Sourcing Channels</h3>
            <div style={{ height: '300px', width: '100%', position: 'relative' }}>
               <ResponsiveContainer>
                  <PieChart>
                     <Pie data={sourceData} innerRadius={70} outerRadius={100} paddingAngle={5} dataKey="value">
                        {sourceData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                     </Pie>
                     <Tooltip contentStyle={{ background: 'var(--surface-primary)', border: 'none', borderRadius: '8px' }} />
                  </PieChart>
               </ResponsiveContainer>
               <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>45%</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>LinkedIn</div>
               </div>
            </div>
         </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
         <h3 style={{ marginBottom: '2rem' }}>Time to Hire Velocity (Days)</h3>
         <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer>
               <AreaChart data={velocityData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                     <linearGradient id="colorVelocity" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                     </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)' }} />
                  <Tooltip contentStyle={{ background: 'var(--surface-primary)', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="days" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorVelocity)" />
               </AreaChart>
            </ResponsiveContainer>
         </div>
      </div>
    </div>
  );
};

export default Reports;
