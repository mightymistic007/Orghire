import React, { useState, useEffect } from 'react';
import { useJobs } from '../context/JobContext';
import { Briefcase, MapPin, DollarSign, Target, UserCheck, Trash2, Mail, ExternalLink, Paperclip, Send } from 'lucide-react';
import axios from 'axios';

const JobLinkedLayout = ({ stage, title, icon: Icon, actionLabel, onAction }) => {
  const { jobs, getCandidatesForJobAndStage, moveCandidate } = useJobs();
  const [selectedJob, setSelectedJob] = useState(null);
  const [candidates, setAllCandidates] = useState([]);
  const [matchedCandidates, setMatchedCandidates] = useState([]);
  const [emailDrawer, setEmailDrawer] = useState(null);
  const [emailDraft, setEmailDraft] = useState({ to: '', subject: '', body: '' });
  const [attachment, setAttachment] = useState(null);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    fetchCandidates();
  }, []);

  useEffect(() => {
     if (selectedJob) {
        const candIds = getCandidatesForJobAndStage(selectedJob.id, stage);
        setMatchedCandidates(candidates.filter(c => candIds.includes(c.id)));
     }
  }, [selectedJob, jobs, stage, candidates]);

  const fetchCandidates = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/employees');
      // Fix: Access nested data array
      setAllCandidates(res.data.data || []);
    } catch (err) { console.error(err); }
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 120px)', gap: '1.5rem', padding: '0 1rem' }}>
      
      {/* SIDEBAR NAVIGATION: JOBS LIST */}
      <div className="glass-panel" style={{ width: '300px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '0.85rem', fontWeight: '800', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Filter by Job</h2>
          <Briefcase size={16} opacity={0.4} />
        </div>
        
        <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {jobs.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', opacity: 0.5 }}>No jobs created yet.</div>
          ) : (
            jobs.map(job => (
              <div 
                key={job.id} 
                onClick={() => setSelectedJob(job)}
                className={selectedJob?.id === job.id ? 'active-job-card' : 'glass-card'} 
                style={{ padding: '1rem', cursor: 'pointer', borderLeft: selectedJob?.id === job.id ? '4px solid var(--accent-primary)' : '1px solid var(--border-color)' }}
              >
                <div style={{ fontWeight: '700', fontSize: '0.9rem' }}> {job.role} </div>
                <div style={{ fontSize: '0.7rem', opacity: 0.6, marginTop: '2px' }}> {job.date} </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* STAGE WORKSPACE: CANDIDATES */}
      <div className="glass-panel" style={{ flex: 1, padding: '2.5rem', overflowY: 'auto' }}>
        {selectedJob ? (
          <div style={{ animation: 'slideInRight 0.3s ease' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
                <div><h1 style={{ fontSize: '2rem', fontWeight: '800' }}>{selectedJob.role}: {title}</h1></div>
                <div style={{ textAlign: 'right' }}><div style={{ fontSize: '2.5rem', fontWeight: '900', color: 'var(--accent-primary)', lineHeight: '1' }}>{matchedCandidates.length}</div><div style={{ fontSize: '0.75rem', opacity: 0.6 }}>ACTIVE IN {stage.toUpperCase()}</div></div>
             </div>

             {matchedCandidates.length > 0 ? (
               <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                  {matchedCandidates.map(cand => (
                    <div key={cand.id} className="glass-card" style={{ padding: '1.5rem', borderTop: '4px solid var(--accent-primary)' }}>
                      <div style={{ fontWeight: '800', fontSize: '1.2rem', marginBottom: '0.25rem' }}>{cand.name}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>{cand.position}</div>
                      
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                         {onAction && (
                           <button onClick={() => onAction(cand.id, selectedJob.id)} className="btn btn-primary" style={{ flex: 1, padding: '0.6rem', fontSize: '0.8rem' }}>
                             {actionLabel}
                           </button>
                         )}
                         <button className="btn btn-outline" style={{ padding: '0.6rem' }} onClick={() => {
                            setEmailDrawer(cand);
                            setEmailDraft({
                               to: `${cand.name.replace(/\s+/g, '.').toLowerCase()}@applicant.app`,
                               subject: stage === 'interview' ? `Orghire: Interview Invitation for ${selectedJob.role}` : `Update regarding ${selectedJob.role}`,
                               body: stage === 'interview' ? `Hi ${cand.name.split(' ')[0]},\n\nCongratulations! We would like to advance you to the interview phase for the ${selectedJob.role} position.\n\nPlease prepare to discuss your background and technical proficiency.\n\nMeeting Link: https://meet.google.com/orghire-xyz\n\nBest,\nRecruiting Team` : `Hi ${cand.name.split(' ')[0]},\n\nWe have an update regarding your application for ${selectedJob.role}.\n\nBest,\nRecruiting Team`
                            });
                         }}><Mail size={16} /></button>
                      </div>
                    </div>
                  ))}
               </div>
             ) : (
               <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--hover-bg)', borderRadius: '20px' }}>
                  <Icon size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                  <h3>No candidates in {stage} stage yet.</h3>
                  <p>Source them from the Jobs tab match recommendations.</p>
               </div>
             )}
          </div>
        ) : (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', opacity: 0.5 }}>
             <Target size={80} style={{ marginBottom: '1.5rem' }} />
             <h2>Pipeline Flow</h2>
             <p>Select a job from history to manage the candidates in this stage.</p>
          </div>
        )}
      </div>

      {/* EMAIL COMPOSER DRAWER */}
      {emailDrawer && (
        <>
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 999, backdropFilter: 'blur(2px)' }} onClick={() => setEmailDrawer(null)}></div>
          <div style={{ position: 'fixed', right: 0, top: 0, bottom: 0, width: '450px', background: 'var(--surface-primary)', borderLeft: '1px solid var(--border-color)', zIndex: 1000, padding: '2.5rem', animation: 'slideInRight 0.3s ease', display: 'flex', flexDirection: 'column', boxShadow: '-10px 0 40px rgba(0,0,0,0.5)' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Mail size={20} color="var(--accent-primary)" /> Compose Message</h2>
                <button onClick={() => setEmailDrawer(null)} className="btn btn-outline" style={{ border: 'none', padding: '0.5rem' }}>×</button>
             </div>
             
             <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem', display: 'block' }}>To Candidate</label>
                <input className="input-field" value={emailDraft.to} onChange={(e) => setEmailDraft({...emailDraft, to: e.target.value})} />
             </div>
             
             <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem', display: 'block' }}>Subject</label>
                <input className="input-field" value={emailDraft.subject} onChange={(e) => setEmailDraft({...emailDraft, subject: e.target.value})} />
             </div>
             
             <div style={{ marginBottom: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem', display: 'block' }}>Message (Supports Links & Formatting)</label>
                <textarea 
                   className="input-field" 
                   style={{ flex: 1, resize: 'none', padding: '1rem', lineHeight: '1.5', borderRadius: '12px' }} 
                   value={emailDraft.body}
                   onChange={(e) => setEmailDraft({...emailDraft, body: e.target.value})}
                />
             </div>
             
             {attachment && (
                <div style={{ padding: '0.75rem 1rem', background: 'rgba(99,102,241,0.1)', borderRadius: '8px', border: '1px solid rgba(99,102,241,0.2)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <div style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Paperclip size={14} /> {attachment.name}
                   </div>
                   <button onClick={() => setAttachment(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>×</button>
                </div>
             )}

             <div style={{ display: 'flex', gap: '1rem' }}>
                <label className="btn btn-outline" style={{ flex: 1, justifyContent: 'center', cursor: 'pointer', margin: 0, opacity: isSending ? 0.6 : 1 }}>
                   <input type="file" style={{ display: 'none' }} disabled={isSending} onChange={(e) => setAttachment(e.target.files[0])} />
                   <Paperclip size={16} /> Attach
                </label>
                <button className="btn btn-primary" style={{ flex: 2, justifyContent: 'center', opacity: isSending ? 0.7 : 1 }} disabled={isSending} onClick={async () => { 
                   if (!emailDraft.to || !emailDraft.subject || !emailDraft.body) return alert("Please fill out subject and message.");
                   
                   setIsSending(true);
                   const formData = new FormData();
                   formData.append('to', emailDraft.to);
                   formData.append('subject', emailDraft.subject);
                   formData.append('body', emailDraft.body);
                   if (attachment) formData.append('attachment', attachment);
                   
                   try {
                      const res = await axios.post('http://localhost:8080/api/email/send', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
                      alert(res.data.message || `Email sent successfully to ${emailDrawer.name}!`);
                      setEmailDrawer(null); 
                      setAttachment(null);
                   } catch (err) {
                      alert(err.response?.data?.error || 'Failed to send email. Check backend connection.');
                   } finally {
                      setIsSending(false);
                   }
                }}>
                   {isSending ? (
                     <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>Sending...</span>
                   ) : (
                     <><Send size={16} /> Send Email</>
                   )}
                </button>
             </div>
          </div>
        </>
      )}

    </div>
  );
};

export default JobLinkedLayout;
