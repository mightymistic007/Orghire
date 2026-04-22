import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Activity, LayoutDashboard, Settings2, MapPin, List, Sunrise, Sun, Sunset, Moon, 
  Briefcase, Users, Building2, Contact, Mail, CheckCircle, StickyNote, TrendingUp, 
  Wallet, ChevronRight, FileText, ExternalLink, Zap, Target, ShieldCheck, Globe2, Upload, Download
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
  Tooltip as RechartsTooltip, CartesianGrid, Legend, LineChart, Line, AreaChart, Area 
} from 'recharts';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ef4444'];

const Dashboard = () => {
  const { isAuthenticated, user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ total_profiles: 0, pipeline_stages: [], skills_breakdown: {}, regions_breakdown: {}, today_added: 0, interviewing_count: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/dashboard');
      setStats(response.data || {});
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
          } else {
            entry.target.classList.remove('reveal-visible');
          }
        });
      }, observerOptions);

      const revealElements = document.querySelectorAll('.reveal-on-scroll');
      revealElements.forEach(el => observer.observe(el));

      return () => observer.disconnect();
    }
  }, [loading, isAuthenticated]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Activity className="animate-pulse text-accent-primary" size={48} />
      </div>
    );
  }

  const barData = (stats.pipeline_stages || []).map(s => ({ name: s.Stage, count: s.Count }));
  const sortedRegions = Object.entries(stats.regions_breakdown || {})
    .map(([region, count]) => ({ region, count }))
    .sort((a, b) => b.count - a.count);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 12) return { text: "Good Morning", Icon: Sunrise };
    if (hour >= 12 && hour < 16) return { text: "Good Afternoon", Icon: Sun };
    if (hour >= 16 && hour < 21) return { text: "Good Evening", Icon: Sunset };
    return { text: "Good Night", Icon: Moon };
  };
  const { text: greetingText, Icon: GreetingIcon } = getGreeting();

  // --- MANAGEMENT VIEW (AUTHENTICATED) ---
  const renderManagementDashboard = () => (
    <div style={{ padding: '0', animation: 'slideUpFade 0.5s ease', width: '100%' }}>
      
      <div className="glass-panel" style={{ padding: '0.8rem 1.5rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(90deg, rgba(99,102,241,0.05), transparent)', borderRadius: '12px' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['overview', 'analytics', 'tasks'].map(tab => (
            <button 
              key={tab} 
              onClick={() => setActiveTab(tab)}
              style={{ 
                padding: '0.6rem 1.5rem', 
                borderRadius: '8px', 
                border: 'none', 
                background: activeTab === tab ? 'var(--accent-primary)' : 'transparent',
                color: activeTab === tab ? 'white' : 'var(--text-secondary)',
                fontWeight: '600',
                fontSize: '0.85rem',
                cursor: 'pointer',
                transition: 'var(--transition)'
              }}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '8px', height: '8px', background: 'var(--success)', borderRadius: '50%' }}></div>
          {stats.today_added} Resumes Parsed Today
        </div>
      </div>

      {activeTab === 'overview' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
            {[
              { label: 'Live Jobs', val: 14, icon: <Briefcase size={20} color="#ff6a00" />, trend: '+2' },
              { label: 'Candidates', val: stats.total_profiles, icon: <Users size={20} color="#3b82f6" />, trend: `+${stats.today_added}` },
              { label: 'Companies', val: 48, icon: <Building2 size={20} color="#10b981" />, trend: '0' },
              { label: 'Active Interviews', val: stats.interviewing_count, icon: <Contact size={20} color="#a855f7" />, trend: '+4' },
            ].map((kpi, i) => (
              <div key={i} className="bento-card" style={{ display: 'flex', flexDirection: 'column', padding: '1.5rem', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  {kpi.icon}
                  <span style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: '700' }}>{kpi.trend}</span>
                </div>
                <div style={{ fontSize: '1.8rem', fontWeight: '800' }}>{kpi.val}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600' }}>{kpi.label}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
            <div className="glass-panel" style={{ padding: '2rem', minHeight: '400px' }}>
              <h3 style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '1.1rem' }}>
                Pipeline Velocity <Target size={18} opacity={0.6} />
              </h3>
              <div style={{ height: '300px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={barData}>
                    <defs>
                      <linearGradient id="manFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                    <RechartsTooltip 
                      contentStyle={{ background: 'var(--bg-color)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                    />
                    <Area type="monotone" dataKey="count" stroke="var(--accent-primary)" strokeWidth={3} fill="url(#manFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>Quick Actions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  { label: 'Bulk Update Resumes', icon: <Upload size={18} />, color: 'var(--accent-primary)' },
                  { label: 'Export Talent Market', icon: <Download size={18} />, color: 'var(--success)' },
                  { label: 'Schedule Interview', icon: <Users size={18} />, color: '#f59e0b' },
                ].map((act, i) => (
                  <button key={i} className="btn btn-outline" style={{ justifyContent: 'flex-start', width: '100%', padding: '1rem', background: 'var(--hover-bg)' }}>
                    <span style={{ color: act.color }}>{act.icon}</span>
                    <span style={{ fontSize: '0.9rem' }}>{act.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', animation: 'slideUpFade 0.4s ease' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>Skills Saturation</h3>
              <div style={{ height: '300px' }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={Object.entries(stats.skills_breakdown).map(([name, value]) => ({ name, value })).slice(0, 6)}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {Object.entries(stats.skills_breakdown).map((entry, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="glass-panel" style={{ padding: '2rem' }}>
               <h3 style={{ marginBottom: '1.5rem' }}>Regional Coverage</h3>
               <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {sortedRegions.slice(0, 5).map((r, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ width: '100px', fontSize: '0.85rem' }}>{r.region}</div>
                      <div style={{ flex: 1, height: '8px', background: 'var(--hover-bg)', borderRadius: '4px' }}>
                        <div style={{ width: `${(r.count/stats.total_profiles)*100}%`, height: '100%', background: COLORS[i % COLORS.length], borderRadius: '4px' }}></div>
                      </div>
                      <div style={{ fontSize: '0.85rem', fontWeight: '700' }}>{r.count}</div>
                    </div>
                  ))}
               </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '2rem', borderTop: '3px solid #8b5cf6' }}>
             <h3 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <TrendingUp size={18} color="#8b5cf6" /> Market Intelligence: Skill Velocity
             </h3>
             <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Automated Skill Gap Analytics tracking candidate supply and demand over the last 30 days.</p>
             
             <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 2px minmax(0, 1fr)', gap: '2rem' }}>
                <div>
                   <h4 style={{ color: 'var(--success)', marginBottom: '1rem', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Trending Up (High Demand)</h4>
                   {[ 
                      { skill: 'PostgreSQL', change: '+24%' },
                      { skill: 'Golang', change: '+18%' },
                      { skill: 'React / Next.js', change: '+12%' }
                   ].map((s, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.8rem', background: 'rgba(16,185,129,0.05)', borderRadius: '8px', marginBottom: '0.5rem' }}>
                         <span style={{ fontWeight: '600' }}>{s.skill}</span>
                         <span style={{ color: 'var(--success)', fontWeight: '800' }}>↑ {s.change}</span>
                      </div>
                   ))}
                </div>
                <div style={{ background: 'var(--border-color)' }}></div>
                <div>
                   <h4 style={{ color: 'var(--danger)', marginBottom: '1rem', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Trending Down (Market Saturated)</h4>
                   {[ 
                      { skill: 'Angular', change: '-15%' },
                      { skill: 'jQuery', change: '-10%' },
                      { skill: 'PHP', change: '-8%' }
                   ].map((s, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.8rem', background: 'rgba(239,68,68,0.05)', borderRadius: '8px', marginBottom: '0.5rem' }}>
                         <span style={{ fontWeight: '600' }}>{s.skill}</span>
                         <span style={{ color: 'var(--danger)', fontWeight: '800' }}>↓ {s.change}</span>
                      </div>
                   ))}
                </div>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'tasks' && (
        <div className="glass-panel" style={{ padding: '2rem', animation: 'slideUpFade 0.4s ease' }}>
           <h3 style={{ marginBottom: '1.5rem' }}>Pending Onboarding Tasks</h3>
           <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { title: 'Review Parsed Resume: Arjun Patel', priority: 'High', due: 'Today' },
                { title: 'Verify Skills: Emily White', priority: 'Medium', due: 'Tomorrow' },
                { title: 'Technical Interview: Zara Khan', priority: 'Critical', due: '2 Hours' },
              ].map((task, i) => (
                <div key={i} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <CheckCircle size={20} color="var(--accent-primary)" />
                    <div>
                      <div style={{ fontWeight: '600' }}>{task.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Due {task.due}</div>
                    </div>
                  </div>
                  <span className="badge" style={{ background: task.priority === 'Critical' ? 'rgba(239,68,68,0.1)' : 'rgba(99,102,241,0.1)', color: task.priority === 'Critical' ? 'var(--danger)' : 'var(--accent-primary)' }}>{task.priority}</span>
                </div>
              ))}
           </div>
        </div>
      )}
    </div>
  );

  // --- PERFECT GUEST DASHBOARD (NON-AUTHENTICATED) ---
  const renderGuestDashboard = () => (
    <div style={{ animation: 'slideUpFade 0.6s ease' }}>
      
      {/* Premium Hero Section */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '10rem 2rem 8rem 2rem', background: 'radial-gradient(circle at top, rgba(99,102,241,0.05) 0%, transparent 70%)', width: '100%' }}>
        <h1 style={{ fontSize: '4.5rem', fontWeight: '900', marginBottom: '1.5rem', lineHeight: '1.1', color: 'var(--text-primary)', maxWidth: '1000px' }}>
           Scale Your <span style={{ background: 'linear-gradient(to right, #6366f1, #00d2ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Recruitment</span><br />
           With Absolute Intelligence.
        </h1>
        <p style={{ fontSize: '1.4rem', color: 'var(--text-secondary)', maxWidth: '800px', lineHeight: '1.7', marginBottom: '4rem' }}>
           The only platform that combines local data sovereignty with AI-driven talent matchmaking. 
           Secure, fast, and designed for high-growth hiring teams.
        </p>
        <div style={{ display: 'flex', gap: '2rem' }}>
           <button onClick={() => window.dispatchEvent(new CustomEvent('open-signup-modal'))} className="btn btn-primary" style={{ padding: '1.2rem 4rem', fontSize: '1.2rem', borderRadius: '50px', boxShadow: '0 8px 25px var(--accent-glow)' }}>Start Your Journey</button>
        </div>
      </div>

      <div style={{ height: '4rem' }}></div>

      {/* Feature Teasers (Bento Style) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4rem', marginBottom: '8rem', width: '100%' }}>
         <div className="glass-panel reveal-on-scroll reveal-left" style={{ padding: '2.5rem', borderTop: '4px solid #6366f1', transitionDelay: '0ms' }}>
            <Zap size={32} color="#6366f1" style={{ marginBottom: '1.5rem' }} />
            <h3 style={{ marginBottom: '1rem' }}>Instant Matching</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Our proprietary scanning engine matches candidates to roles in milliseconds based on skill density and location.</p>
         </div>
         <div className="glass-panel reveal-on-scroll reveal-left" style={{ padding: '2.5rem', borderTop: '4px solid #10b981', transitionDelay: '200ms' }}>
            <Target size={32} color="#10b981" style={{ marginBottom: '1.5rem' }} />
            <h3 style={{ marginBottom: '1rem' }}>Local Sourcing</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Search globally, source locally. Orghire optimizes your talent search based on regional availability and spread.</p>
         </div>
         <div className="glass-panel reveal-on-scroll reveal-left" style={{ padding: '2.5rem', borderTop: '4px solid #f59e0b', transitionDelay: '400ms' }}>
            <ShieldCheck size={32} color="#f59e0b" style={{ marginBottom: '1.5rem' }} />
            <h3 style={{ marginBottom: '1rem' }}>Data Sovereignty</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Your candidate data never leaves your control. Built for organizations that demand the highest security standards.</p>
         </div>
      </div>
      
      {/* Kanban Global Insights Graph */}
      <div className="glass-panel reveal-on-scroll" style={{ padding: '4rem', marginBottom: '8rem', width: '100%', border: '1px solid var(--border-color)', background: 'linear-gradient(180deg, var(--surface-primary) 0%, rgba(99,102,241,0.02) 100%)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '3rem' }}>
              <div>
                  <h2 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.8rem' }}>Global Talent Velocity</h2>
                  <p style={{ color: 'var(--text-secondary)', maxWidth: '500px' }}>Real-time distribution of candidates across your recruitment stages. Tracking the pulse of the digital talent market.</p>
              </div>
              <div style={{ padding: '0.75rem 1.5rem', background: 'var(--hover-bg)', borderRadius: '30px', color: 'var(--accent-primary)', fontSize: '0.85rem', fontWeight: '700' }}>
                  Live Pipeline
              </div>
          </div>

          <div style={{ height: '350px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={barData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <defs>
                          <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                          </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                      <XAxis 
                          dataKey="name" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: 'var(--text-secondary)', fontSize: 12, fontWeight: 500 }}
                          dy={10}
                      />
                      <YAxis hide />
                      <RechartsTooltip 
                          contentStyle={{ background: 'var(--surface-primary)', border: '1px solid var(--border-color)', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}
                          itemStyle={{ color: '#6366f1', fontWeight: 800 }}
                      />
                      <Area 
                          type="monotone" 
                          dataKey="count" 
                          stroke="#6366f1" 
                          strokeWidth={4}
                          fillOpacity={1} 
                          fill="url(#colorCount)" 
                          animationDuration={2500}
                      />
                  </AreaChart>
              </ResponsiveContainer>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: '4rem', marginTop: '3rem', padding: '2rem', borderTop: '1px solid var(--border-color)' }}>
              {barData.map((stage, i) => (
                  <div key={i} style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.4rem', letterSpacing: '2px' }}>{stage.name}</div>
                      <div style={{ fontSize: '1.4rem', fontWeight: '900' }}>{stage.count}</div>
                  </div>
              ))}
          </div>
      </div>

      {/* Live Preview Teaser */}
      <div className="glass-panel reveal-on-scroll" style={{ marginBottom: '6rem', padding: '5rem', display: 'flex', gap: '6rem', alignItems: 'center', width: '100%', transform: 'translateY(40px)', transition: 'opacity 1.2s ease, transform 1.2s ease' }}>
         <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '1.5rem' }}>Your Recruitment Briefing</h2>
            <div style={{ background: 'var(--hover-bg)', padding: '1.5rem', borderRadius: '12px', borderLeft: '5px solid var(--accent-primary)', marginBottom: '1.5rem' }}>
                <h4 style={{ color: 'var(--accent-primary)', marginBottom: '0.5rem' }}>{greetingText}, Guest</h4>
                <p style={{ fontSize: '1.1rem' }}><strong>{stats.total_profiles} Talent Profiles</strong> currently indexed and ready to be sourced.</p>
            </div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>Sign in to unlock full analytics, technical assessment tools, and one-click candidate onboarding.</p>
         </div>
         <div style={{ flex: 1.2, height: '350px', background: 'var(--surface-secondary)', borderRadius: '20px', border: '1px solid var(--border-color)', position: 'relative', overflow: 'hidden' }}>
            <style>{`
               @keyframes radarPulse {
                  0% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.6); }
                  70% { box-shadow: 0 0 0 15px rgba(99, 102, 241, 0); }
                  100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0); }
               }
               .glowing-dot {
                  position: absolute;
                  width: 8px;
                  height: 8px;
                  background: var(--accent-primary);
                  border-radius: 50%;
                  animation: radarPulse 2s infinite;
                  cursor: pointer;
                  transition: transform 0.2s ease;
                  z-index: 10;
               }
               .glowing-dot:hover {
                  transform: scale(1.5);
               }
               .glowing-dot::after {
                  content: attr(data-pop);
                  position: absolute;
                  top: 15px;
                  left: 50%;
                  transform: translateX(-50%);
                  background: var(--surface-primary);
                  padding: 6px 10px;
                  border-radius: 6px;
                  font-size: 0.75rem;
                  font-weight: 700;
                  color: var(--text-primary);
                  opacity: 0;
                  pointer-events: none;
                  white-space: nowrap;
                  border: 1px solid var(--border-color);
                  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                  transition: opacity 0.2s ease, transform 0.2s ease;
               }
               .glowing-dot:hover::after {
                  opacity: 1;
                  transform: translateX(-50%) translateY(2px);
               }
            `}</style>
            
            <div style={{ 
               position: 'absolute', inset: '2rem 1rem', 
               backgroundImage: 'url("https://upload.wikimedia.org/wikipedia/commons/e/ec/World_map_blank_without_borders.svg")', 
               backgroundSize: '100% 100%', 
               backgroundPosition: 'center', 
               backgroundRepeat: 'no-repeat',
               opacity: 0.15,
               filter: 'invert(1)'
            }}></div>

            {/* Simulated Live Talent Data Nodes - Final Calibration */}
            <div className="glowing-dot" style={{ top: '33%', left: '26%', animationDelay: '0s' }} data-pop="New York: 42 Profiles"></div>
            <div className="glowing-dot" style={{ top: '35%', left: '16%', animationDelay: '0.4s' }} data-pop="San Francisco: 85 Profiles"></div>
            <div className="glowing-dot" style={{ top: '27%', left: '46.5%', animationDelay: '0.8s' }} data-pop="London: 31 Profiles"></div>
            <div className="glowing-dot" style={{ top: '42%', left: '60%', animationDelay: '1.2s' }} data-pop="Dubai: 19 Profiles"></div>
            <div className="glowing-dot" style={{ top: '56%', left: '73%', animationDelay: '0.6s' }} data-pop="Singapore: 56 Profiles"></div>
            <div className="glowing-dot" style={{ top: '35%', left: '84%', animationDelay: '1.5s' }} data-pop="Tokyo: 22 Profiles"></div>
            <div className="glowing-dot" style={{ top: '68%', left: '84%', animationDelay: '1.1s' }} data-pop="Sydney: 14 Profiles"></div>
            <div className="glowing-dot" style={{ top: '50%', left: '48.5%', animationDelay: '0.9s' }} data-pop="Lagos: 34 Profiles"></div>
            <div className="glowing-dot" style={{ top: '66%', left: '31%', animationDelay: '0.3s' }} data-pop="São Paulo: 40 Profiles"></div>

            <div style={{ position: 'absolute', bottom: '1.5rem', right: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0,0,0,0.5)', padding: '0.5rem 1rem', borderRadius: '30px', border: '1px solid var(--border-color)', backdropFilter: 'blur(5px)', zIndex: 10 }}>
               <div style={{ width: '8px', height: '8px', background: 'var(--success)', borderRadius: '50%', boxShadow: '0 0 10px var(--success)' }}></div>
               <span style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Global Nodes Active</span>
            </div>
         </div>
      </div>
    </div>
  );

  return isAuthenticated ? renderManagementDashboard() : renderGuestDashboard();
};

export default Dashboard;
