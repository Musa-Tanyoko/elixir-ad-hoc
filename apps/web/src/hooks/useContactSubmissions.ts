import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface ContactSubmission {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    status: 'new' | 'in_progress' | 'resolved';
    timestamp: Timestamp;
    responses?: Array<{
        message: string;
        respondedBy: string;
        timestamp: Timestamp;
    }>;
}

interface UseContactSubmissionsReturn {
    submissions: ContactSubmission[];
    loading: boolean;
    error: string | null;
}

export function useContactSubmissions(): UseContactSubmissionsReturn {
    const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        console.log('useContactSubmissions: Setting up subscription');

        const q = query(
            collection(db, 'contact_submissions'),
            orderBy('timestamp', 'desc')
        );

        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                console.log('useContactSubmissions: Received update');
                const newSubmissions = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })) as ContactSubmission[];

                console.log('useContactSubmissions: Processed submissions:', newSubmissions.length);
                setSubmissions(newSubmissions);
                setLoading(false);
            },
            (error) => {
                console.error('useContactSubmissions: Error:', error);
                setError('Failed to load contact submissions');
                setLoading(false);
            }
        );

        return () => {
            console.log('useContactSubmissions: Cleaning up subscription');
            unsubscribe();
        };
    }, []);

    return { submissions, loading, error };
}