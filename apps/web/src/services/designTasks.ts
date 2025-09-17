import {
    collection,
    query,
    where,
    orderBy,
    getDocs,
    getDoc,
    doc,
    updateDoc,
    serverTimestamp,
    onSnapshot,
    Timestamp,
    addDoc,
    arrayUnion
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface DesignTask {
    id: string;
    projectId: string;
    projectTitle: string;
    title: string;
    description: string;
    status: 'pending' | 'in_progress' | 'review' | 'completed';
    priority: 'low' | 'medium' | 'high';
    assignedTo: string;
    clientName: string;
    designerName: string;
    mockups: string[];
    createdAt: Timestamp;
    dueDate: Timestamp;
    attachments: Array<{
        name: string;
        url: string;
        type: string;
        uploadedAt: Timestamp;
    }>;
    comments?: Array<{
        id: string;
        content: string;
        createdBy: string;
        createdAt: Timestamp;
    }>;
}

export class DesignService {
    private static readonly COLLECTION = 'design_tasks';

    static subscribeToDesignTasks(
        projectId: string | undefined,
        callback: (tasks: DesignTask[]) => void,
        onError: (error: Error) => void
    ): () => void {
        console.log('DesignService: Setting up tasks subscription for project:', projectId);

        const q = projectId
            ? query(
                collection(db, this.COLLECTION),
                where('projectId', '==', projectId),
                orderBy('dueDate', 'asc')
            )
            : query(
                collection(db, this.COLLECTION),
                orderBy('dueDate', 'asc')
            );

        return onSnapshot(
            q,
            {
                next: (snapshot) => {
                    const tasks = snapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    })) as DesignTask[];
                    console.log('DesignService: Received tasks:', tasks.length);
                    callback(tasks);
                },
                error: (error) => {
                    console.error('DesignService: Subscription error:', error);
                    onError(error);
                }
            }
        );
    }

    static async createTask(task: Omit<DesignTask, 'id'>): Promise<string> {
        try {
            const docRef = await addDoc(collection(db, this.COLLECTION), {
                ...task,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
            return docRef.id;
        } catch (error) {
            console.error('Error creating design task:', error);
            throw error;
        }
    }

    static async updateTaskStatus(taskId: string, status: DesignTask['status']): Promise<void> {
        try {
            const taskRef = doc(db, this.COLLECTION, taskId);
            await updateDoc(taskRef, {
                status,
                updatedAt: serverTimestamp()
            });
        } catch (error) {
            console.error('Error updating task status:', error);
            throw error;
        }
    }

    static async addComment(taskId: string, content: string, createdBy: string): Promise<void> {
        try {
            const taskRef = doc(db, this.COLLECTION, taskId);
            const comment = {
                id: Date.now().toString(),
                content,
                createdBy,
                createdAt: Timestamp.now()
            };
            await updateDoc(taskRef, {
                comments: arrayUnion(comment),
                updatedAt: serverTimestamp()
            });
        } catch (error) {
            console.error('Error adding comment:', error);
            throw error;
        }
    }

    static async updateTask(taskId: string, updates: Partial<DesignTask>): Promise<void> {
        try {
            const taskRef = doc(db, this.COLLECTION, taskId);
            await updateDoc(taskRef, {
                ...updates,
                updatedAt: serverTimestamp()
            });
        } catch (error) {
            console.error('Error updating task:', error);
            throw error;
        }
    }

    static async addAttachment(
        taskId: string,
        attachment: { name: string; url: string; type: string; }
    ): Promise<void> {
        try {
            const taskRef = doc(db, this.COLLECTION, taskId);
            const newAttachment = {
                ...attachment,
                uploadedAt: Timestamp.now()
            };
            await updateDoc(taskRef, {
                attachments: arrayUnion(newAttachment),
                updatedAt: serverTimestamp()
            });
        } catch (error) {
            console.error('Error adding attachment:', error);
            throw error;
        }
    }

    static async verifyTaskExists(taskId: string): Promise<boolean> {
        try {
            const taskRef = doc(db, this.COLLECTION, taskId);
            const taskDoc = await getDoc(taskRef);
            return taskDoc.exists();
        } catch (error) {
            console.error('Error verifying task:', error);
            throw error;
        }
    }

    static async uploadMockup(taskId: string, file: File): Promise<void> {
        try {
            const taskRef = doc(db, this.COLLECTION, taskId);
            const mockupUrl = await this.uploadFile(file);
            await updateDoc(taskRef, {
                mockups: arrayUnion(mockupUrl),
                updatedAt: serverTimestamp()
            });
        } catch (error) {
            console.error('Error uploading mockup:', error);
            throw error;
        }
    }

    private static async uploadFile(file: File): Promise<string> {
        // TODO: Implement file upload to storage
        return Promise.resolve('https://example.com/mockup.jpg');
    }
}