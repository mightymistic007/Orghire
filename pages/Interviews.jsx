import React from 'react';
import JobLinkedLayout from '../components/JobLinkedLayout';
import { UserCheck, Zap } from 'lucide-react';
import { useJobs } from '../context/JobContext';

const Interviews = () => {
    const { moveCandidate } = useJobs();
    
    return (
        <JobLinkedLayout 
            stage="interview" 
            title="Active Interviews" 
            icon={Zap} 
            actionLabel="Confirm Hire"
            onAction={(candId, jobId) => moveCandidate(candId, jobId, 'hired')}
        />
    );
};

export default Interviews;
