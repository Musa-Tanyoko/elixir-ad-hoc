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
    setDoc
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../lib/firebase';

export type DesignTaskStatus =
    | 'pending_review'
    | 'in_progress'
    | 'blocked'
    | 'needs_revision'
    | 'completed';

export interface DemoLink {
    url: string;
    description: string;
    addedAt: Timestamp;
}

export interface Mockup {
    url: string;
    uploadedAt: Timestamp;
    version: number;
    demoLink?: DemoLink;
}

export interface DesignTask {
    id: string;
    projectId: string;
    projectTitle: string;
    clientName: string;
    designerId: string;
    designerName: string;
    requirements: string;
    status: DesignTaskStatus;
    projectStatus: 'pending' | 'development' | 'approved' | 'completed' | 'denied';
    mockups: Mockup[];
    feedback?: string;
    feedbackDate?: Timestamp;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

export class DesignService {
    private static readonly COLLECTION = 'design_tasks';

    static async uploadMockup(taskId: string, file: File): Promise<void> {
        try {
            console.log('DesignService: Uploading mockup:', { taskId, fileName: file.name });

            // Get current task to determine version number
            const taskRef = doc(db, this.COLLECTION, taskId);
            const taskDoc = await getDoc(taskRef);
            const task = taskDoc.data() as DesignTask;
            const version = (task.mockups?.length || 0) + 1;

            // Upload file to storage
            const fileRef = ref(storage, `designs/${taskId}/v${version}/${file.name}`);
            await uploadBytes(fileRef, file);
            const url = await getDownloadURL(fileRef);

            // Add mockup to task
            const mockup: Mockup = {
                url,
                uploadedAt: Timestamp.now(),
                version
            };

            await updateDoc(taskRef, {
                mockups: [...(task.mockups || []), mockup],
                updatedAt: serverTimestamp()
            });

            // Create a deliverable for the client to review
            await this.createDeliverableFromMockup(task, mockup);

            console.log('DesignService: Mockup uploaded successfully');
        } catch (error) {
            console.error('DesignService: Error uploading mockup:', error);
            throw error;
        }
    }

    static subscribeToTasks(
        designerId: string,
        onUpdate: (tasks: DesignTask[]) => void,
        onError: (error: FirestoreError) => void
    ): () => void {
        console.log('DesignService: Setting up tasks subscription for designer:', designerId);

        // Query for all tasks and filter by designerId and projectStatus
        // This avoids the composite index requirement
        const q = query(
            collection(db, this.COLLECTION),
            orderBy('updatedAt', 'desc')
        );

        return onSnapshot(
            q,
            {
                next: (snapshot) => {
                    console.log('DesignService: Raw snapshot:', {
                        size: snapshot.size,
                        empty: snapshot.empty,
                        docs: snapshot.docs.map(doc => ({ id: doc.id, data: doc.data() }))
                    });

                    const allTasks = snapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    })) as DesignTask[];

                    // Filter by designerId and projectStatus
                    const filteredTasks = allTasks.filter(task => 
                        task.designerId === designerId && 
                        ['development', 'approved'].includes(task.projectStatus)
                    );

                    console.log('DesignService: Received tasks:', {
                        total: allTasks.length,
                        filtered: filteredTasks.length,
                        designerId,
                        tasks: filteredTasks.map(t => ({ id: t.id, projectTitle: t.projectTitle, designerId: t.designerId }))
                    });
                    onUpdate(filteredTasks);
                },
                error: (error: FirestoreError) => {
                    console.error('DesignService: Tasks subscription error:', error);
                    onError(error);
                }
            }
        );
    }

    static subscribeToTasksForUser(
        userUid: string,
        onUpdate: (tasks: DesignTask[]) => void,
        onError: (error: FirestoreError) => void
    ): () => void {
        console.log('DesignService: Setting up tasks subscription for user:', userUid);

        // Query for all tasks and filter by designerId and projectStatus
        const q = query(
            collection(db, this.COLLECTION),
            orderBy('updatedAt', 'desc')
        );

        return onSnapshot(
            q,
            {
                next: (snapshot) => {
                    console.log('DesignService: Raw snapshot for user:', {
                        size: snapshot.size,
                        empty: snapshot.empty,
                        userUid,
                        docs: snapshot.docs.map(doc => ({ id: doc.id, data: doc.data() }))
                    });

                    const allTasks = snapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    })) as DesignTask[];

                    // Filter by projectStatus first
                    const activeTasks = allTasks.filter(task => 
                        ['development', 'approved'].includes(task.projectStatus)
                    );

                    // For now, show all active tasks since we don't have proper user mapping
                    // TODO: Implement proper user-to-designer mapping
                    const userTasks = activeTasks; // Show all tasks for now

                    console.log('DesignService: Received tasks for user:', {
                        total: allTasks.length,
                        active: activeTasks.length,
                        userTasks: userTasks.length,
                        userUid,
                        tasks: userTasks.map(t => ({ id: t.id, projectTitle: t.projectTitle, designerId: t.designerId }))
                    });
                    onUpdate(userTasks);
                },
                error: (error: FirestoreError) => {
                    console.error('DesignService: Tasks subscription error:', error);
                    onError(error);
                }
            }
        );
    }

    static async updateTaskStatus(taskId: string, newStatus: DesignTaskStatus): Promise<void> {
        try {
            console.log('DesignService: Updating task status:', { taskId, newStatus });
            const taskRef = doc(db, this.COLLECTION, taskId);
            await updateDoc(taskRef, {
                status: newStatus,
                updatedAt: serverTimestamp()
            });
            console.log('DesignService: Task status updated successfully');
        } catch (error) {
            console.error('DesignService: Error updating task status:', error);
            throw error;
        }
    }

    static getStatusColor(status: DesignTaskStatus): string {
        const colors = {
            pending_review: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
            in_progress: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
            blocked: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
            needs_revision: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
            completed: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
        } as const;
        return colors[status];
    }

    static getStatusLabel(status: DesignTaskStatus): string {
        const labels = {
            pending_review: 'Pending Review',
            in_progress: 'In Progress',
            blocked: 'Blocked',
            needs_revision: 'Needs Revision',
            completed: 'Completed'
        } as const;
        return labels[status];
    }

    static async addDemoLink(taskId: string, mockupId: string, demoLink: { url: string; description: string }): Promise<void> {
        try {
            console.log('DesignService: Adding demo link:', { taskId, mockupId, demoLink });
            const taskRef = doc(db, this.COLLECTION, taskId);
            const taskDoc = await getDoc(taskRef);
            const task = taskDoc.data() as DesignTask;

            // Find the mockup and add the demo link
            const updatedMockups = task.mockups.map(mockup =>
                mockup.version.toString() === mockupId
                    ? {
                        ...mockup,
                        demoLink: {
                            ...demoLink,
                            addedAt: Timestamp.now()
                        }
                    }
                    : mockup
            );

            await updateDoc(taskRef, {
                mockups: updatedMockups,
                updatedAt: serverTimestamp()
            });

            console.log('DesignService: Demo link added successfully');
        } catch (error) {
            console.error('DesignService: Error adding demo link:', error);
            throw error;
        }
    }

    static async createDeliverableFromMockup(task: DesignTask, mockup: Mockup): Promise<void> {
        try {
            console.log('DesignService: Creating deliverable from mockup:', { taskId: task.id, version: mockup.version });

            // Create deliverable in the project's deliverables subcollection
            const deliverableRef = doc(collection(db, `projects/${task.projectId}/deliverables`));
            const deliverableData = {
                id: deliverableRef.id,
                projectId: task.projectId,
                title: `${task.projectTitle} - Design Mockup v${mockup.version}`,
                description: `Design mockup for ${task.projectTitle}. Please review and provide feedback.`,
                status: 'pending',
                version: mockup.version,
                demoLink: {
                    url: mockup.url,
                    description: `Design mockup version ${mockup.version}`
                },
                feedback: [],
                changeHistory: [],
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };

            await setDoc(deliverableRef, deliverableData);

            console.log('DesignService: Deliverable created successfully');
        } catch (error) {
            console.error('DesignService: Error creating deliverable:', error);
            throw error;
        }
    }
}