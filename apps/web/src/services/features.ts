import {
    collection,
    query,
    where,
    orderBy,
    doc,
    updateDoc,
    serverTimestamp,
    onSnapshot,
    Timestamp,
    addDoc,
    getDoc,
    FirestoreError,
    writeBatch
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { getAuth } from 'firebase/auth';

export interface Feature {
    id: string;
    projectId: string;
    projectTitle: string;
    title: string;
    description: string;
    status: 'pending' | 'in_review' | 'approved' | 'changes_requested';
    priority?: 'low' | 'medium' | 'high';
    createdAt: Timestamp;
    updatedAt: Timestamp;
    assignedTo?: string[];
    demoLinks?: Array<{
        url: string;
        description?: string;
        addedAt: Timestamp;
        addedBy: string;
    }>;
    feedback?: string;
}

interface DemoLink {
    url: string;
    description?: string;
}

export class FeatureService {
    private static readonly COLLECTION = 'features';

    static async addDemoLink(featureId: string, demo: DemoLink): Promise<void> {
        try {
            console.log('FeatureService: Adding demo link:', { featureId, demo });
            const auth = getAuth();
            const addedBy = auth.currentUser?.email || 'Unknown';

            const featureRef = doc(db, this.COLLECTION, featureId);
            const featureDoc = await getDoc(featureRef);

            if (!featureDoc.exists()) {
                throw new Error('Feature not found');
            }

            const batch = writeBatch(db);

            // Update feature with new demo link
            const currentDemoLinks = featureDoc.data().demoLinks || [];
            batch.update(featureRef, {
                demoLinks: [
                    ...currentDemoLinks,
                    {
                        ...demo,
                        addedAt: serverTimestamp(),
                        addedBy
                    }
                ],
                status: 'in_review',
                updatedAt: serverTimestamp()
            });

            // Create notification for client
            const feature = featureDoc.data() as Feature;
            const notificationRef = collection(db, 'notifications');
            batch.set(doc(notificationRef), {
                projectId: feature.projectId,
                type: 'demo_added',
                featureId,
                message: `New demo added for feature: ${feature.title}`,
                timestamp: serverTimestamp(),
                read: false
            });

            await batch.commit();
            console.log('FeatureService: Demo link added successfully');
        } catch (error) {
            console.error('FeatureService: Error adding demo link:', error);
            throw error;
        }
    }

    static async updateStatus(
        featureId: string,
        status: Feature['status']
    ): Promise<void> {
        try {
            console.log('FeatureService: Updating status:', { featureId, status });
            const featureRef = doc(db, this.COLLECTION, featureId);
            await updateDoc(featureRef, {
                status,
                updatedAt: serverTimestamp()
            });
            console.log('FeatureService: Status updated successfully');
        } catch (error) {
            console.error('FeatureService: Error updating status:', error);
            throw error;
        }
    }

    static subscribeToFeatures(
        onUpdate: (features: Feature[]) => void,
        onError: (error: Error) => void,
        filter?: {
            projectId?: string;
            status?: Feature['status'];
            assignedTo?: string;
        }
    ): () => void {
        console.log('FeatureService: Setting up features subscription:', filter);

        let q = query(
            collection(db, this.COLLECTION),
            orderBy('updatedAt', 'desc')
        );

        if (filter?.projectId) {
            q = query(q, where('projectId', '==', filter.projectId));
        }

        if (filter?.status) {
            q = query(q, where('status', '==', filter.status));
        }

        if (filter?.assignedTo) {
            q = query(q, where('assignedTo', 'array-contains', filter.assignedTo));
        }

        return onSnapshot(
            q,
            {
                next: (snapshot) => {
                    const features = snapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    })) as Feature[];

                    console.log('FeatureService: Features update received:', features.length);
                    onUpdate(features);
                },
                error: (error: FirestoreError) => {
                    console.error('FeatureService: Features subscription error:', error);
                    onError(error);
                }
            }
        );
    }

    static async getFeature(featureId: string): Promise<Feature> {
        try {
            console.log('FeatureService: Getting feature:', featureId);
            const featureDoc = await getDoc(doc(db, this.COLLECTION, featureId));
            if (!featureDoc.exists()) {
                throw new Error('Feature not found');
            }
            const feature = {
                id: featureDoc.id,
                ...featureDoc.data()
            } as Feature;
            console.log('FeatureService: Feature retrieved:', feature);
            return feature;
        } catch (error) {
            console.error('FeatureService: Error getting feature:', error);
            throw error;
        }
    }
}

