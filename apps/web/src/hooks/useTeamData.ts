import { useState, useEffect } from 'react';
import { TeamService, TeamMember } from '../services/team';

interface TeamData {
    members: TeamMember[];
    teamMembers: TeamMember[];
    loading: boolean;
    error: string | null;
}

export function useTeamData(): TeamData {
    const [members, setMembers] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        console.log('Setting up team members subscription');
        const unsubscribe = TeamService.subscribeToTeamMembers(
            (updatedMembers) => {
                console.log('Received team members:', updatedMembers.length);
                setMembers(updatedMembers);
                setLoading(false);
            },
            (error) => {
                console.error('Error in team members subscription:', error);
                setError(error.message);
                setLoading(false);
            }
        );

        return () => {
            console.log('Cleaning up team members subscription');
            unsubscribe();
        };
    }, []);

    return { members, teamMembers: members, loading, error };
}

