import React from 'react';
import JobLinkedLayout from '../components/JobLinkedLayout';
import { UserCheck, Trophy } from 'lucide-react';
import { useJobs } from '../context/JobContext';

const Hires = () => {
    const { moveCandidate } = useJobs();
    
    return (
        <JobLinkedLayout 
            stage="hired" 
            title="Selected Talent" 
            icon={Trophy} 
            actionLabel="Move to Contact stage"
            onAction={(candId, jobId) => moveCandidate(candId, jobId, 'contact')}
        />
    );
};

export default Hires;
