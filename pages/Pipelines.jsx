import React, { useState, useEffect } from 'react';
import { useJobs } from '../context/JobContext';
import { Briefcase, Zap, Target, Trophy, UserPlus, ArrowRight, Search } from 'lucide-react';
import axios from 'axios';

const Pipelines = () => {
    const { jobs, pipeline } = useJobs();
    const [selectedJob, setSelectedJob] = useState(null);
    const [candidates, setAllCandidates] = useState([]);

    useEffect(() => { fetchCandidates(); }, []);
    const fetchCandidates = async () => {
       try { const res = await axios.get('http://localhost:8080/api/employees'); setAllCandidates(res.data.data || []); } 
       catch (err) { console.error(err); }
    };

    const getCandidatesInStage = (stage) => {
       const candIds = pipeline.filter(p => p.jobId === selectedJob?.id && p.stage === stage).map(p => p.candId);
       return candidates.filter(c => candIds.includes(c.id));
    };

    return (
        <div style={{ display: 'flex', height: 'calc(100vh - 120px)', gap: '1rem', padding: '0 1rem' }}>
            <div className="glass-panel" style={{ width: '280px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-color)' }}>
                    <h2 style={{ fontSize: '0.85rem', fontWeight: '800' }}>Active Pipelines</h2>
                </div>
                <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {jobs.map(job => {
                        const jobStats = pipeline.filter(p => p.jobId === job.id);
                        const rejected = jobStats.filter(p => p.stage === 'rejected').length;
                        const hired = jobStats.filter(p => p.stage === 'hired').length;
                        const moving = jobStats.filter(p => p.stage !== 'rejected' && p.stage !== 'hired').length;
                        const total = jobStats.length || 1;

                        return (
                            <div key={job.id} onClick={() => setSelectedJob(job)} 
                                 className={selectedJob?.id === job.id ? 'active-job-card' : 'glass-card'} 
                                 style={{ padding: '1.25rem', cursor: 'pointer', transition: 'all 0.3s ease', borderLeft: selectedJob?.id === job.id ? '4px solid var(--accent-primary)' : '1px solid var(--border-color)' }}>
                               <div style={{ fontWeight: '800', fontSize: '0.95rem', marginBottom: '0.8rem' }}>{job.role}</div>
                               
                               {/* Funnel Overview Bars */}
                               <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                       <div style={{ flex: 1, height: '4px', background: 'var(--hover-bg)', borderRadius: '2px', overflow: 'hidden' }}>
                                           <div style={{ width: `${(rejected/total)*100}%`, height: '100%', background: 'var(--danger)' }} />
                                       </div>
                                       <span style={{ fontSize: '0.7rem', opacity: 0.6, minWidth: '55px' }}>{rejected} Reject</span>
                                   </div>
                                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                       <div style={{ flex: 1, height: '4px', background: 'var(--hover-bg)', borderRadius: '2px', overflow: 'hidden' }}>
                                           <div style={{ width: `${(moving/total)*100}%`, height: '100%', background: 'var(--accent-primary)' }} />
                                       </div>
                                       <span style={{ fontSize: '0.7rem', opacity: 0.6, minWidth: '55px' }}>{moving} Move</span>
                                   </div>
                                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                       <div style={{ flex: 1, height: '4px', background: 'var(--hover-bg)', borderRadius: '2px', overflow: 'hidden' }}>
                                           <div style={{ width: `${(hired/total)*100}%`, height: '100%', background: 'var(--success)' }} />
                                       </div>
                                       <span style={{ fontSize: '0.7rem', opacity: 0.6, minWidth: '55px' }}>{hired} Hired</span>
                                   </div>
                               </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem', overflow: 'hidden' }}>
              {selectedJob ? (
                <>
                  {/* Phase Summary Bar (Actual Numbers) */}
                  <div className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', padding: '1.5rem', borderRadius: '16px', background: 'var(--surface-primary)' }}>
                      <div style={{ flex: 1, borderRight: '1px solid var(--border-color)', paddingRight: '1rem' }}>
                          <div style={{ fontSize: '0.8rem', opacity: 0.6, marginBottom: '0.4rem' }}>Hiring Phase</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                               <span style={{ fontSize: '1.4rem', fontWeight: '800' }}>{getCandidatesInStage('review').length}</span>
                               <div style={{ flex: 1, height: '8px', background: 'var(--hover-bg)', borderRadius: '4px' }}>
                                   <div style={{ width: `${Math.min((getCandidatesInStage('review').length/10)*100, 100)}%`, height: '100%', background: 'var(--accent-start)', borderRadius: '4px' }} />
                               </div>
                          </div>
                      </div>
                      <div style={{ flex: 1, borderRight: '1px solid var(--border-color)', padding: '0 1.5rem' }}>
                          <div style={{ fontSize: '0.8rem', opacity: 0.6, marginBottom: '0.4rem' }}>Interview Phase</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                               <span style={{ fontSize: '1.4rem', fontWeight: '800' }}>{getCandidatesInStage('interview').length}</span>
                               <div style={{ flex: 1, height: '8px', background: 'var(--hover-bg)', borderRadius: '4px' }}>
                                   <div style={{ width: `${Math.min((getCandidatesInStage('interview').length/10)*100, 100)}%`, height: '100%', background: 'var(--accent-primary)', borderRadius: '4px' }} />
                               </div>
                          </div>
                      </div>
                      <div style={{ flex: 1, paddingLeft: '1.5rem' }}>
                          <div style={{ fontSize: '0.8rem', opacity: 0.6, marginBottom: '0.4rem' }}>Contact Phase</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                               <span style={{ fontSize: '1.4rem', fontWeight: '800' }}>{getCandidatesInStage('task').length}</span>
                               <div style={{ flex: 1, height: '8px', background: 'var(--hover-bg)', borderRadius: '4px' }}>
                                   <div style={{ width: `${Math.min((getCandidatesInStage('task').length/10)*100, 100)}%`, height: '100%', background: 'var(--success)', borderRadius: '4px' }} />
                               </div>
                          </div>
                      </div>
                  </div>

                  <div style={{ flex: 1, display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem' }}>
                    <PipelineColumn title="In Review" icon={Search} candidates={getCandidatesInStage('review')} color="var(--text-secondary)" />
                    <PipelineColumn title="Interviews" icon={Zap} candidates={getCandidatesInStage('interview')} color="#f59e0b" />
                    <PipelineColumn title="Tasks / Assessments" icon={Target} candidates={getCandidatesInStage('task')} color="#10b981" />
                    <PipelineColumn title="Hired" icon={Trophy} candidates={getCandidatesInStage('hired')} color="var(--accent-primary)" />
                  </div>
                </>
              ) : <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.5 }}><h2>Select a job to visualize the recruitment funnel</h2></div>}
            </div>
        </div>
    );
};

const PipelineColumn = ({ title, icon: Icon, candidates, color }) => (
    <div className="glass-panel" style={{ minWidth: '320px', flex: 1, display: 'flex', flexDirection: 'column', padding: '1.5rem', background: 'rgba(255,255,255,0.02)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem', borderBottom: `2px solid ${color}`, paddingBottom: '0.8rem' }}>
            <Icon size={20} color={color} fill={color + '22'} />
            <span style={{ fontWeight: '800', fontSize: '0.95rem' }}>{title}</span>
            <span style={{ marginLeft: 'auto', background: color + '22', color: color, padding: '2px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '800' }}>{candidates.length}</span>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {candidates.map(cand => (
              <div key={cand.id} className="glass-card" style={{ padding: '1.2rem', cursor: 'pointer', borderLeft: `3px solid ${color}` }}>
                  <div style={{ fontWeight: '700', fontSize: '1rem', color: 'var(--text-primary)' }}>{cand.name}</div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.6, marginTop: '2px' }}>{cand.position}</div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}><ArrowRight size={14} opacity={0.3} /></div>
              </div>
            ))}
            {candidates.length === 0 && <div style={{ padding: '2rem', textAlign: 'center', opacity: 0.3, fontSize: '0.85rem' }}>Stage Empty</div>}
        </div>
    </div>
);

export default Pipelines;
