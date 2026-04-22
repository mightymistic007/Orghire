import React from 'react';
import JobLinkedLayout from '../components/JobLinkedLayout';
import { Target, UserPlus } from 'lucide-react';
import { useJobs } from '../context/JobContext';

const Tasks = () => {
    const { moveCandidate } = useJobs();
    
    return (
        <JobLinkedLayout 
            stage="task" 
            title="Skill Assessments" 
            icon={Target} 
            actionLabel="Move to Hiring Stage"
            onAction={(candId, jobId) => moveCandidate(candId, jobId, 'hired')}
        />
    );
};

export default Tasks;
