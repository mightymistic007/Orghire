import React, { useState, useEffect } from 'react';
import { useJobs } from '../context/JobContext';
import { Mail, Phone, MapPin, ExternalLink, UserCircle, Briefcase, Target, Zap } from 'lucide-react';
import axios from 'axios';

const Contacts = () => {
  const { jobs, getCandidatesForJobAndStage } = useJobs();
  const [selectedJob, setSelectedJob] = useState(null);
  const [candidates, setAllCandidates] = useState([]);
  const [matchedCandidates, setMatchedCandidates] = useState([]);

  useEffect(() => {
    fetchCandidates();
  }, []);

  useEffect(() => {
     if (selectedJob) {
        const candIds = getCandidatesForJobAndStage(selectedJob.id, 'contact');
        setMatchedCandidates(candidates.filter(c => candIds.includes(c.id)));
     }
  }, [selectedJob, jobs, candidates]);

  const fetchCandidates = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/employees');
      // Correct for nested data structure
      setAllCandidates(res.data.data || []);
    } catch (err) { console.error(err); }
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 120px)', gap: '1.5rem', padding: '0 1rem' }}>
      
      <div className="glass-panel" style={{ width: '300px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '0.85rem', fontWeight: '800' }}>Filter Contacts</h2>
          <Briefcase size={16} opacity={0.4} />
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {jobs.map(job => (
            <div key={job.id} onClick={() => setSelectedJob(job)} className={selectedJob?.id === job.id ? 'active-job-card' : 'glass-card'} style={{ padding: '1rem', cursor: 'pointer' }}>
               <div style={{ fontWeight: '700', fontSize: '0.9rem' }}>{job.role}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-panel" style={{ flex: 1, padding: '2.5rem', overflowY: 'auto' }}>
        {selectedJob ? (
          <div>
            <h1 style={{ marginBottom: '2rem' }}>Final Talent Contacts: {selectedJob.role}</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '2rem' }}>
               {matchedCandidates.map(cand => (
                 <div key={cand.id} className="glass-card" style={{ padding: '2rem', borderTop: '6px solid var(--accent-primary)', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}><UserCircle size={40} opacity={0.1} /></div>
                    <h2 style={{ marginBottom: '0.5rem' }}>{cand.name}</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{cand.position}</p>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', background: 'var(--hover-bg)', padding: '1.5rem', borderRadius: '12px' }}>
                       <div style={{ display: 'flex', itemsAlign: 'center', gap: '0.75rem' }}><Mail size={18} color="var(--accent-primary)" /> {cand.email || 'N/A'}</div>
                       <div style={{ display: 'flex', itemsAlign: 'center', gap: '0.75rem' }}><Phone size={18} color="var(--accent-primary)" /> {cand.phone || '+1 XXX XXX XXXX'}</div>
                       <div style={{ display: 'flex', itemsAlign: 'center', gap: '0.75rem' }}><MapPin size={18} color="var(--accent-primary)" /> {cand.location || 'Remote'}</div>
                    </div>

                     <div style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                        <div style={{ width: '100%', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', opacity: 0.5, marginBottom: '0.25rem' }}>Quick-Fire Templates</div>
                        <a href={`mailto:${cand.email}?subject=Follow-up: ${selectedJob.role}&body=Hi ${cand.name}, checking in regarding the next steps...`} className="btn btn-outline" style={{ fontSize: '0.7rem', padding: '0.4rem 0.8rem', borderStyle: 'dashed' }}>Status Check</a>
                        <a href={`mailto:${cand.email}?subject=Hiring Update: ${selectedJob.role}&body=Hi ${cand.name}, we are pleased to proceed with an offer...`} className="btn btn-outline" style={{ fontSize: '0.7rem', padding: '0.4rem 0.8rem', borderStyle: 'dashed' }}>Offer Proposal</a>
                        <a href={`mailto:${cand.email}?subject=Welcome to the team! &body=Hi ${cand.name}, here are your onboarding instructions...`} className="btn btn-outline" style={{ fontSize: '0.7rem', padding: '0.4rem 0.8rem', borderStyle: 'dashed' }}>Onboarding</a>
                     </div>

                     <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                        <button className="btn btn-primary" style={{ flex: 1, boxShadow: '0 4px 12px var(--accent-glow)' }}>Send Offer Letter</button>
                        <button className="btn btn-outline" style={{ flex: 1 }}><ExternalLink size={16} /> Portfolio</button>
                     </div>
                 </div>
               ))}
            </div>
          </div>
        ) : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.5 }}><h2>Select a job to view finalized contacts</h2></div>}
      </div>
    </div>
  );
};

export default Contacts;
