import { collection, query, where, onSnapshot, FirestoreError } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Feedback } from '../types/feedback';

export type { Feedback };

export class FeedbackService {
    static async updateFeedbackStatus(feedbackId: string, isResolved: boolean): Promise<void> {
        try {
            // This would typically update the feedback status in the database
            console.log('FeedbackService: Updating feedback status:', feedbackId, isResolved);
        } catch (error) {
            console.error('FeedbackService: Error updating feedback status:', error);
            throw error;
        }
    }

    static subscribeToFeedback(
        projectId: string,
        onUpdate: (feedback: Feedback[]) => void,
        onError: (error: FirestoreError) => void
    ): () => void {
        console.log('FeedbackService: Setting up feedback subscription for project:', projectId);
        
        const q = query(
            collection(db, 'feedback'),
            where('projectId', '==', projectId)
        );

        return onSnapshot(q, 
            (snapshot) => {
                const feedback = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                } as Feedback));
                onUpdate(feedback);
            },
            onError
        );
    }
}