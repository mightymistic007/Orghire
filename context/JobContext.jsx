import React, { createContext, useContext, useState, useEffect } from 'react';

const JobContext = createContext();

export const JobProvider = ({ children }) => {
  const [jobs, setJobs] = useState(JSON.parse(localStorage.getItem('orghire_jobs')) || []);
  const [pipeline, setPipeline] = useState(JSON.parse(localStorage.getItem('orghire_pipeline')) || []);
  const [companies, setCompanies] = useState([
    { id: 1, name: 'Google', industry: 'Tech', location: 'Mountain View' },
    { id: 2, name: 'Apple', industry: 'Consumer Electronics', location: 'Cupertino' },
    { id: 3, name: 'Meta', industry: 'Social Media', location: 'Menlo Park' }
  ]);

  useEffect(() => {
    localStorage.setItem('orghire_jobs', JSON.stringify(jobs));
  }, [jobs]);

  useEffect(() => {
    localStorage.setItem('orghire_pipeline', JSON.stringify(pipeline));
  }, [pipeline]);

  const addJob = (job) => {
    setJobs(prev => [job, ...prev]);
  };

  const moveCandidate = (candId, jobId, stage) => {
    setPipeline(prev => {
      const filtered = prev.filter(p => !(p.candId === candId && p.jobId === jobId));
      return [...filtered, { candId, jobId, stage }];
    });
  };

  const getCandidatesForJobAndStage = (jobId, stage) => {
    return pipeline.filter(p => p.jobId === jobId && p.stage === stage).map(p => p.candId);
  };

  const getStats = (jobId) => {
    const jobPipeline = pipeline.filter(p => p.jobId === jobId);
    return {
      interview: jobPipeline.filter(p => p.stage === 'interview').length,
      task: jobPipeline.filter(p => p.stage === 'task').length,
      hired: jobPipeline.filter(p => p.stage === 'hired').length,
      rejected: jobPipeline.filter(p => p.stage === 'rejected').length
    };
  };

  return (
    <JobContext.Provider value={{ jobs, setJobs, addJob, pipeline, moveCandidate, getCandidatesForJobAndStage, getStats, companies }}>
      {children}
    </JobContext.Provider>
  );
};

export const useJobs = () => useContext(JobContext);
