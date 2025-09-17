import { useState, useEffect } from 'react';
import { DeliverableService, Deliverable } from '../services/deliverables';

interface DeliverablesData {
    deliverables: Deliverable[];
    loading: boolean;
    error: string | null;
}

export function useDeliverables(projectId: string): DeliverablesData {
    const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        console.log('Setting up deliverables subscription for project:', projectId);
        const unsubscribe = DeliverableService.subscribeToDeliverables(
            projectId,
            (updatedDeliverables) => {
                console.log('Received deliverables:', updatedDeliverables.length);
                setDeliverables(updatedDeliverables);
                setLoading(false);
            },
            (error) => {
                console.error('Error in deliverables subscription:', error);
                setError(error.message);
                setLoading(false);
            }
        );

        return () => {
            console.log('Cleaning up deliverables subscription');
            unsubscribe();
        };
    }, [projectId]);

    return { deliverables, loading, error };
}

