import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Plus, Briefcase, Calendar, MapPin, Target, DollarSign, 
  Users, Search, Zap, X, UserPlus 
} from 'lucide-react';
import { useJobs } from '../context/JobContext';

const Jobs = () => {
  const { jobs, addJob, moveCandidate } = useJobs();
  const [selectedJob, setSelectedJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [matchedCandidates, setMatchedCandidates] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newJob, setNewJob] = useState({
    role: '', experience: '', skills: '', location: '', stipend: '', type: 'Remote'
  });

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/employees');
      // The API returns { data: [...], total: ... }
      setCandidates(res.data.data || []);
    } catch (err) {
      console.error('Error fetching candidates:', err);
    }
  };

  const handleCreate = (e) => {
    e.preventDefault();
    const job = { ...newJob, id: Date.now(), date: new Date().toISOString().split('T')[0] };
    addJob(job);
    setShowCreate(false);
    setNewJob({ role: '', experience: '', skills: '', location: '', stipend: '', type: 'Remote' });
  };

  const findMatches = (job) => {
    if (!job) return;
    const requiredSkills = job.skills.toLowerCase().split(',').map(s => s.trim()).filter(s => s);
    
    const matches = candidates.filter(cand => {
      const candSkills = (cand.skills || '').toLowerCase();
      const skillMatch = requiredSkills.some(rs => candSkills.includes(rs));
      const roleMatch = (cand.position || '').toLowerCase().includes(job.role.toLowerCase());
      return skillMatch || roleMatch;
    }).map(cand => {
      const candSkills = (cand.skills || '').toLowerCase();
      const score = requiredSkills.reduce((acc, rs) => acc + (candSkills.includes(rs) ? 1 : 0), 0) + 
                   ((cand.position || '').toLowerCase().includes(job.role.toLowerCase()) ? 2 : 0);
      return { ...cand, matchScore: score };
    }).sort((a, b) => b.matchScore - a.matchScore);

    setMatchedCandidates(matches);
  };

  const selectJob = (job) => {
    setSelectedJob(job);
    setShowCreate(false);
    findMatches(job);
  };

  const handleStageMove = (candId, jobId, stage) => {
    moveCandidate(candId, jobId, stage);
    // Simple feedback?
    alert(`Candidate added to ${stage} stage!`);
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 72px)', gap: '1.5rem', padding: '0' }}>
      
      {/* SIDEBAR NAVIGATION (STACKED) */}
      <div style={{ width: '320px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        
        {/* TOP ACTION BAR */}
        <div 
          onClick={() => { setShowCreate(true); setSelectedJob(null); }}
          className="glass-panel" 
          style={{ 
            padding: '1rem 1.5rem', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '1.25rem', 
            cursor: 'pointer',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        >
           <button 
             className="btn btn-primary" 
             style={{ 
                width: '46px', height: '46px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px var(--accent-glow)', pointerEvents: 'none', minWidth: '46px', padding: 0
             }}
           >
             <Plus size={40} strokeWidth={3.5} color="#ffffff" />
           </button>
           <span style={{ fontWeight: '700', fontSize: '1.1rem' }}>Add a Job</span>
        </div>

        {/* BOTTOM HISTORY */}
        <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '0.85rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>Job Postings</h2>
          </div>
          
          <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {jobs.length === 0 && !showCreate && (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                No active postings.
              </div>
            )}
            {jobs.map(job => (
              <div 
                key={job.id} 
                onClick={() => selectJob(job)}
                className={selectedJob?.id === job.id ? 'active-job-card' : 'glass-card'} 
                style={{ 
                  padding: '1.25rem', cursor: 'pointer', borderLeft: selectedJob?.id === job.id ? '4px solid var(--accent-primary)' : '1px solid var(--border-color)', background: selectedJob?.id === job.id ? 'rgba(99, 102, 241, 0.05)' : ''
                }}
              >
                <div style={{ fontWeight: '700', fontSize: '1rem', marginBottom: '0.5rem' }}> {job.role} </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
                   <span>{job.date}</span>
                   <span style={{ color: 'var(--accent-primary)', fontWeight: '600' }}>{job.type}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* THE MAIN WORKSPACE */}
      <div className="glass-panel" style={{ flex: 1, padding: '2.5rem', overflowY: 'auto' }}>
        {showCreate ? (
          <div style={{ maxWidth: '800px', animation: 'slideUpFade 0.4s ease' }}>
            <h1 style={{ marginBottom: '2.5rem', fontWeight: '800' }}>Open a New Role</h1>
            <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div className="input-group" style={{ gridColumn: 'span 2' }}>
                <label className="input-label">Job Role</label>
                <input className="input-field" required value={newJob.role} onChange={e => setNewJob({...newJob, role: e.target.value})} placeholder="Title" />
              </div>
              <div className="input-group"><label className="input-label">Experience</label><input className="input-field" required value={newJob.experience} onChange={e => setNewJob({...newJob, experience: e.target.value})} /></div>
              <div className="input-group"><label className="input-label">Stipend</label><input className="input-field" required value={newJob.stipend} onChange={e => setNewJob({...newJob, stipend: e.target.value})} /></div>
              <div className="input-group" style={{ gridColumn: 'span 2' }}><label className="input-label">Technical Skills</label><input className="input-field" required value={newJob.skills} onChange={e => setNewJob({...newJob, skills: e.target.value})} placeholder="Comma separated" /></div>
              <div className="input-group">
                <label className="input-label">Work Location (Office/Branch)</label>
                <input 
                  className="input-field" 
                  required 
                  value={newJob.location} 
                  onChange={e => setNewJob({...newJob, location: e.target.value})} 
                  placeholder="e.g. London Headquarters"
                />
              </div>
              <div className="input-group"><label className="input-label">Role Type</label><select className="input-field" value={newJob.type} onChange={e => setNewJob({...newJob, type: e.target.value})}><option value="Remote">Remote</option><option value="Hybrid">Hybrid</option><option value="On-site">On-site</option></select></div>
              <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1.5rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '1.2rem', fontSize: '1rem' }}>Launch Recruitment Matcher</button>
                <button type="button" className="btn btn-outline" onClick={() => setShowCreate(false)} style={{ padding: '1.2rem 2.5rem' }}>Cancel</button>
              </div>
            </form>
          </div>
        ) : selectedJob ? (
          <div style={{ animation: 'slideInRight 0.3s ease' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '2rem', marginBottom: '2rem' }}>
                <div><h1 style={{ fontSize: '2.4rem', fontWeight: '800' }}>{selectedJob.role}</h1><div style={{ display: 'flex', gap: '2rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}><span><MapPin size={16} /> {selectedJob.location}</span><span><Briefcase size={16} /> {selectedJob.experience}</span><span><DollarSign size={16} /> {selectedJob.stipend}</span></div></div>
                <div style={{ textAlign: 'right' }}><div style={{ fontSize: '2.5rem', fontWeight: '900', color: 'var(--accent-primary)', lineHeight: '1' }}>{matchedCandidates.length}</div><div style={{ fontSize: '0.75rem', opacity: 0.6 }}>MATCHES FOUND</div></div>
             </div>

             <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Zap size={22} color="#f59e0b" fill="#f59e0b" /> Match Recommendations</h3>

             <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.5rem' }}>
                {matchedCandidates.map(cand => (
                  <div key={cand.id} className="glass-card" style={{ padding: '1.5rem', borderTop: '4px solid var(--accent-primary)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div><div style={{ fontWeight: '800', fontSize: '1.1rem' }}>{cand.name}</div><div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{cand.position}</div></div>
                      <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '4px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '700' }}>{cand.matchScore} pts</div>
                    </div>
                    
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                       {(cand.skills || '').split(',').map((s, i) => <span key={i} style={{ background: 'var(--hover-bg)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.7rem' }}>{s.trim()}</span>)}
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                       <button onClick={() => handleStageMove(cand.id, selectedJob.id, 'interview')} className="btn btn-primary" style={{ flex: 1, fontSize: '0.8rem', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                         <UserPlus size={14} /> Interview
                       </button>
                       <button onClick={() => handleStageMove(cand.id, selectedJob.id, 'task')} className="btn btn-outline" style={{ flex: 1, fontSize: '0.8rem', padding: '0.5rem' }}>
                         Assign Task
                       </button>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        ) : (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', opacity: 0.5 }}>
             <Target size={80} style={{ marginBottom: '2rem' }} />
             <h2>Ready to Match?</h2>
             <p>Select a job or create a new one to begin your recruitment journey.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Jobs;
