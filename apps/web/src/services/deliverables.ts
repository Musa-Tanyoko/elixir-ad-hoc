import {
    collection,
    query,
    where,
    orderBy,
    getDocs,
    doc,
    updateDoc,
    serverTimestamp,
    onSnapshot,
    Timestamp,
    addDoc,
    arrayUnion,
    FirestoreError
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface Deliverable {
    id: string;
    projectId: string;
    title: string;
    description: string;
    status: 'pending' | 'approved' | 'changes_requested';
    version: number;
    createdAt: Timestamp;
    updatedAt: Timestamp;
    dueDate: Timestamp;
    feedback?: Array<{
        id: string;
        content: string;
        createdAt: Timestamp;
        updatedAt: Timestamp;
    }>;
}

export class DeliverableService {
    private static readonly COLLECTION = 'deliverables';

    static subscribeToDeliverables(
        projectId: string,
        callback: (deliverables: Deliverable[]) => void,
        onError: (error: Error) => void
    ): () => void {
        console.log('DeliverableService: Setting up deliverables subscription for project:', projectId);

        const q = query(
            collection(db, this.COLLECTION),
            where('projectId', '==', projectId),
            orderBy('createdAt', 'desc')
        );

        return onSnapshot(
            q,
            {
                next: (snapshot) => {
                    const deliverables = snapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    })) as Deliverable[];
                    console.log('DeliverableService: Received deliverables:', deliverables.length);
                    callback(deliverables);
                },
                error: (error: FirestoreError) => {
                    console.error('DeliverableService: Subscription error:', error);
                    if (error.code === 'permission-denied') {
                        onError(new Error('You do not have permission to view deliverables'));
                    } else {
                        onError(error);
                    }
                }
            }
        );
    }

    static async createDeliverable(deliverable: Omit<Deliverable, 'id' | 'createdAt' | 'updatedAt' | 'version'>): Promise<string> {
        try {
            console.log('DeliverableService: Creating new deliverable:', deliverable);

            const docRef = await addDoc(collection(db, this.COLLECTION), {
                ...deliverable,
                version: 1,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                status: 'pending'
            });

            console.log('DeliverableService: Successfully created deliverable with ID:', docRef.id);
            return docRef.id;
        } catch (error) {
            console.error('DeliverableService: Error creating deliverable:', error);
            throw error;
        }
    }

    static async updateStatus(
        deliverableId: string,
        status: Deliverable['status']
    ): Promise<void> {
        try {
            console.log('DeliverableService: Updating deliverable status:', { deliverableId, status });

            const deliverableRef = doc(db, this.COLLECTION, deliverableId);
            await updateDoc(deliverableRef, {
                status,
                updatedAt: serverTimestamp()
            });

            console.log('DeliverableService: Successfully updated deliverable status');
        } catch (error) {
            console.error('DeliverableService: Error updating deliverable status:', error);
            throw error;
        }
    }

    static async addFeedback(
        deliverableId: string,
        content: string
    ): Promise<void> {
        try {
            console.log('DeliverableService: Adding feedback to deliverable:', { deliverableId, content });

            const deliverableRef = doc(db, this.COLLECTION, deliverableId);
            const feedback = {
                id: Date.now().toString(),
                content,
                createdAt: Timestamp.now(),
                updatedAt: Timestamp.now()
            };

            await updateDoc(deliverableRef, {
                feedback: arrayUnion(feedback),
                status: 'changes_requested',
                version: arrayUnion(1),
                updatedAt: serverTimestamp()
            });

            console.log('DeliverableService: Successfully added feedback');
        } catch (error) {
            console.error('DeliverableService: Error adding feedback:', error);
            throw error;
        }
    }
}

