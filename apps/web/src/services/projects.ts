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
    getDocs,
    FirestoreError,
    writeBatch,
    setDoc
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { getAuth } from 'firebase/auth';

export type ProjectStatus =
    | 'pending'        // Initial state (replaces 'submitted')
    | 'development'    // Approved and in active development
    | 'completed'      // Development completed
    | 'denied';        // Project denied

export interface DemoLink {
    url: string;
    title: string;
    description?: string;
}

export interface Feature {
    id: string;
    title: string;
    description: string;
    status: 'pending' | 'in_progress' | 'under_review' | 'approved' | 'rejected' | 'completed';
    approvedBy?: string;
    estimate?: string;
    rejectionReason?: string;
    progress: number;
    createdAt?: Timestamp;
    demoUrl?: string;
    feedback?: string;
}

export interface Project {
    id: string;
    name: string; // Changed from 'title' to 'name' to match backend schema
    description: string;
    status: ProjectStatus;
    clientId: string;
    clientName: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
    requirements: string[];
    userStory: string;
    approverId?: string;
    denierId?: string;
    denialReason?: string;
    deniedBy?: string;
    deniedAt?: Timestamp;
    features?: Feature[];
    assignedTeam?: string[];
    assignedDesigner?: string;
    timeline?: {
        startDate: Timestamp;
        endDate: Timestamp;
    };
    documents?: {
        productDesignDoc?: string;
        technicalDesignDoc?: string;
        todoList?: string;
        customerDocs?: string;
    };
    developmentProgress?: {
        totalFeatures: number;
        completedFeatures: number;
        lastActivity: Timestamp;
        lastActivityBy: string;
    } | null;
    priority?: 'low' | 'medium' | 'high';
    // Development iteration fields
    demoLinks?: DemoLink[];
    extendedDescription?: string;
    attachments?: Array<{
        url: string;
        name: string;
        type: string;
        uploadedAt: Timestamp;
        uploadedBy: string;
    }>;
    developmentNotes?: Array<{
        content: string;
        createdAt: Timestamp;
        createdBy: string;
        updatedAt?: Timestamp;
    }>;
}

interface ApprovalData {
    approverId: string;
    assignedTeam: string[];
    assignedDesigner: string;
    timeline: {
        startDate: Date;
        endDate: Date;
    };
    documents: {
        productDesignDoc?: string;
        technicalDesignDoc?: string;
        todoList?: string;
        customerDocs?: string;
    };
}

interface DenialData {
    denierId: string;
    reason: string;
}

export class ProjectService {
    private static readonly COLLECTION = 'projects';

    static async uploadDocument(projectId: string, type: string, file: File): Promise<string> {
        try {
            console.log('ProjectService: Uploading document:', { projectId, type, fileName: file.name });
            const fileRef = ref(storage, `projects/${projectId}/${type}/${file.name}`);
            await uploadBytes(fileRef, file);
            const url = await getDownloadURL(fileRef);
            console.log('ProjectService: Document uploaded successfully:', url);
            return url;
        } catch (error) {
            console.error('ProjectService: Error uploading document:', error);
            throw error;
        }
    }

    static async updateProjectStatus(projectId: string, newStatus: ProjectStatus): Promise<void> {
        try {
            console.log('ProjectService: Updating project status:', { projectId, newStatus });
            const auth = getAuth();
            const userId = auth.currentUser?.uid;

            if (!userId) {
                throw new Error('No authenticated user found');
            }

            const batch = writeBatch(db);
            const projectRef = doc(db, this.COLLECTION, projectId);

            // Update project status
            batch.update(projectRef, {
                status: newStatus,
                updatedAt: serverTimestamp()
            });

            // Log the status change
            const logRef = collection(db, `projects/${projectId}/development_logs`);
            batch.set(doc(logRef), {
                type: 'status_change',
                from: 'pending',
                to: newStatus,
                timestamp: serverTimestamp(),
                userId,
                details: `Project status updated to ${newStatus}`
            });

            // If moving to development, initialize progress tracking
            if (newStatus === 'development') {
                batch.update(projectRef, {
                    'developmentProgress.totalFeatures': 0,
                    'developmentProgress.completedFeatures': 0,
                    'developmentProgress.lastActivity': serverTimestamp(),
                    'developmentProgress.lastActivityBy': userId
                });
            }

            await batch.commit();
            console.log('ProjectService: Project status updated successfully');
        } catch (error) {
            console.error('ProjectService: Error updating project status:', error);
            throw error;
        }
    }

    static async approveProject(projectId: string, data: ApprovalData): Promise<void> {
        try {
            console.log('ProjectService: Approving project:', { projectId, data });
            const batch = writeBatch(db);

            // Update project status and details
            const projectRef = doc(db, this.COLLECTION, projectId);
            batch.update(projectRef, {
                status: 'development',
                approverId: data.approverId,
                assignedTeam: data.assignedTeam,
                assignedDesigner: data.assignedDesigner,
                timeline: {
                    startDate: Timestamp.fromDate(data.timeline.startDate),
                    endDate: Timestamp.fromDate(data.timeline.endDate)
                },
                documents: data.documents,
                developmentProgress: {
                    totalFeatures: 0,
                    completedFeatures: 0,
                    lastActivity: serverTimestamp(),
                    lastActivityBy: data.approverId
                },
                updatedAt: serverTimestamp()
            });

            // Create notifications for assigned team
            const notificationRef = collection(db, 'notifications');

            // Designer notification
            batch.set(doc(notificationRef), {
                userId: data.assignedDesigner,
                role: 'designer',
                type: 'project_assigned',
                projectId,
                message: `You have been assigned to a new project as designer`,
                timestamp: serverTimestamp(),
                read: false
            });

            // Developer notifications
            data.assignedTeam.forEach(devId => {
                batch.set(doc(notificationRef), {
                    userId: devId,
                    role: 'developer',
                    type: 'project_assigned',
                    projectId,
                    message: `You have been assigned to a new project as developer`,
                    timestamp: serverTimestamp(),
                    read: false
                });
            });

            // Create initial development log
            const logRef = collection(db, `projects/${projectId}/development_logs`);
            batch.set(doc(logRef), {
                type: 'status_change',
                from: 'pending',
                to: 'development',
                timestamp: serverTimestamp(),
                userId: data.approverId,
                details: 'Project approved and moved to development'
            });

            await batch.commit();

            // Create design task for the assigned designer
            await this.createDesignTask(projectId, data.assignedDesigner, data.assignedTeam);
            console.log('ProjectService: Project approved successfully');
        } catch (error) {
            console.error('ProjectService: Error approving project:', error);
            throw error;
        }
    }

    static async denyProject(projectId: string, data: DenialData): Promise<void> {
        try {
            console.log('ProjectService: Denying project:', { projectId, data });
            const batch = writeBatch(db);

            const projectRef = doc(db, this.COLLECTION, projectId);
            batch.update(projectRef, {
                status: 'denied',
                denierId: data.denierId,
                denialReason: data.reason,
                deniedBy: data.denierId,
                deniedAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });

            // Log the denial
            const logRef = collection(db, `projects/${projectId}/development_logs`);
            batch.set(doc(logRef), {
                type: 'status_change',
                from: 'pending',
                to: 'denied',
                timestamp: serverTimestamp(),
                userId: data.denierId,
                details: `Project denied: ${data.reason}`
            });

            await batch.commit();
            console.log('ProjectService: Project denied successfully');
        } catch (error) {
            console.error('ProjectService: Error denying project:', error);
            throw error;
        }
    }

    static async getProjects(): Promise<Project[]> {
        try {
            const projectsRef = collection(db, 'projects');
            const q = query(projectsRef, orderBy('createdAt', 'desc'));
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Project));
        } catch (error) {
            console.error('ProjectService: Error getting projects:', error);
            throw error;
        }
    }

    static subscribeToProjects(
        onUpdate: (projects: Project[]) => void,
        onError: (error: Error) => void,
        filter?: {
            status?: ProjectStatus;
            clientId?: string;
            assignedTeam?: string[];
        }
    ): () => void {
        console.log('ProjectService: Setting up projects subscription:', filter);

        let q = query(
            collection(db, this.COLLECTION),
            orderBy('updatedAt', 'desc')
        );

        if (filter?.status) {
            // Map 'submitted' to 'pending' for consistency
            // @ts-ignore
            const statusToFilter = filter.status === 'submitted' ? 'pending' : filter.status;
            q = query(q, where('status', '==', statusToFilter));
        }

        if (filter?.clientId) {
            q = query(q, where('clientId', '==', filter.clientId));
        }

        if (filter?.assignedTeam) {
            q = query(q, where('assignedTeam', 'array-contains-any', filter.assignedTeam));
        }

        return onSnapshot(
            q,
            {
                next: (snapshot) => {
                    const projects = snapshot.docs.map(doc => {
                        const data = doc.data();
                        // Map 'submitted' to 'pending' in the response
                        const status = data.status === 'submitted' ? 'pending' : data.status;
                        return {
                            id: doc.id,
                            ...data,
                            status
                        };
                    }) as Project[];

                    console.log('ProjectService: Projects update received:', projects.length);
                    onUpdate(projects);
                },
                error: (error: FirestoreError) => {
                    console.error('ProjectService: Projects subscription error:', error);
                    onError(error);
                }
            }
        );
    }

    static async updateProjectProgress(
        projectId: string,
        progress: {
            totalFeatures?: number;
            completedFeatures?: number;
        }
    ): Promise<void> {
        try {
            console.log('ProjectService: Updating project progress:', { projectId, progress });
            const auth = getAuth();
            const userId = auth.currentUser?.uid;

            if (!userId) {
                throw new Error('No authenticated user found');
            }

            const projectRef = doc(db, this.COLLECTION, projectId);
            await updateDoc(projectRef, {
                'developmentProgress.totalFeatures': progress.totalFeatures,
                'developmentProgress.completedFeatures': progress.completedFeatures,
                'developmentProgress.lastActivity': serverTimestamp(),
                'developmentProgress.lastActivityBy': userId,
                updatedAt: serverTimestamp()
            });

            console.log('ProjectService: Project progress updated successfully');
        } catch (error) {
            console.error('ProjectService: Error updating project progress:', error);
            throw error;
        }
    }

    static getStatusColor(status: ProjectStatus): string {
        const colors = {
            pending: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
            development: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
            completed: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
            denied: 'bg-rose-500/20 text-rose-300 border-rose-500/30'
        } as const;
        return colors[status];
    }

    static subscribeToProject(
        projectId: string,
        onUpdate: (project: Project | null) => void,
        onError: (error: Error) => void
    ): () => void {
        console.log('ProjectService: Setting up project subscription:', projectId);

        const projectRef = doc(db, this.COLLECTION, projectId);

        return onSnapshot(
            projectRef,
            {
                next: (snapshot) => {
                    if (!snapshot.exists()) {
                        console.log('ProjectService: Project not found:', projectId);
                        onUpdate(null);
                        return;
                    }

                    const data = snapshot.data();
                    const status = data.status === 'submitted' ? 'pending' : data.status;
                    const project = {
                        id: snapshot.id,
                        ...data,
                        status
                    } as Project;

                    console.log('ProjectService: Project update received:', project);
                    onUpdate(project);
                },
                error: (error: FirestoreError) => {
                    console.error('ProjectService: Project subscription error:', error);
                    onError(error);
                }
            }
        );
    }

    static async addFeature(
        projectId: string,
        feature: Omit<Feature, 'id' | 'status' | 'progress'>
    ): Promise<void> {
        try {
            console.log('ProjectService: Adding feature:', { projectId, feature });
            const auth = getAuth();
            const userId = auth.currentUser?.uid;

            if (!userId) {
                throw new Error('No authenticated user found');
            }

            const projectRef = doc(db, this.COLLECTION, projectId);
            const projectDoc = await getDoc(projectRef);

            if (!projectDoc.exists()) {
                throw new Error('Project not found');
            }

            const project = projectDoc.data() as Project;
            if (project.status === 'denied') {
                throw new Error('Cannot add features to denied projects');
            }

            const newFeature: Feature = {
                id: crypto.randomUUID(),
                ...feature,
                status: 'pending',
                progress: 0
            };

            const features = project.features || [];
            await updateDoc(projectRef, {
                features: [...features, newFeature],
                updatedAt: serverTimestamp()
            });

            // Log the feature addition
            const logRef = collection(db, `projects/${projectId}/development_logs`);
            await addDoc(logRef, {
                type: 'feature_added',
                featureId: newFeature.id,
                featureTitle: newFeature.title,
                timestamp: serverTimestamp(),
                userId
            });

            // Create deliverable if feature has demoUrl
            if (newFeature.demoUrl) {
                await this.createDeliverableFromFeature(projectId, newFeature);
            }

            console.log('ProjectService: Feature added successfully');
        } catch (error) {
            console.error('ProjectService: Error adding feature:', error);
            throw error;
        }
    }

    static async updateFeatureStatus(
        projectId: string,
        featureId: string,
        status: Feature['status'],
        progress: number,
        rejectionReason?: string
    ): Promise<void> {
        try {
            console.log('ProjectService: Updating feature status:', { projectId, featureId, status, progress });
            const auth = getAuth();
            const userId = auth.currentUser?.uid;

            if (!userId) {
                throw new Error('No authenticated user found');
            }

            const projectRef = doc(db, this.COLLECTION, projectId);
            const projectDoc = await getDoc(projectRef);

            if (!projectDoc.exists()) {
                throw new Error('Project not found');
            }

            const project = projectDoc.data() as Project;
            const features = project.features || [];
            const featureIndex = features.findIndex(f => f.id === featureId);

            if (featureIndex === -1) {
                throw new Error('Feature not found');
            }

            features[featureIndex] = {
                ...features[featureIndex],
                status,
                progress,
                ...(rejectionReason && { rejectionReason })
            };

            await updateDoc(projectRef, {
                features,
                updatedAt: serverTimestamp(),
                'developmentProgress.totalFeatures': features.length,
                'developmentProgress.completedFeatures': features.filter(f => f.status === 'completed').length,
                'developmentProgress.lastActivity': serverTimestamp(),
                'developmentProgress.lastActivityBy': userId
            });

            // Log the status update
            const logRef = collection(db, `projects/${projectId}/development_logs`);
            await addDoc(logRef, {
                type: 'feature_status_updated',
                featureId,
                featureTitle: features[featureIndex].title,
                oldStatus: features[featureIndex].status,
                newStatus: status,
                timestamp: serverTimestamp(),
                userId,
                ...(rejectionReason && { rejectionReason })
            });

            console.log('ProjectService: Feature status updated successfully');
        } catch (error) {
            console.error('ProjectService: Error updating feature status:', error);
            throw error;
        }
    }

    static getStatusLabel(status: ProjectStatus): string {
        const labels = {
            pending: 'Pending',
            development: 'In Development',
            completed: 'Completed',
            denied: 'Denied'
        } as const;
        return labels[status];
    }

    static async updateDevelopmentDetails(
        projectId: string,
        updates: {
            demoLinks?: Array<{
                url: string;
                title: string;
                description?: string;
            }>;
            extendedDescription?: string;
            attachments?: Array<{
                url: string;
                name: string;
                type: string;
            }>;
            developmentNotes?: Array<{
                content: string;
                createdAt?: Timestamp;
                createdBy?: string;
            }>;
        }
    ): Promise<void> {
        try {
            console.log('ProjectService: Updating development details:', { projectId, updates });
            const auth = getAuth();
            const userId = auth.currentUser?.uid;

            if (!userId) {
                throw new Error('No authenticated user found');
            }

            const projectRef = doc(db, this.COLLECTION, projectId);
            const batch = writeBatch(db);

            // Process attachments if provided
            if (updates.attachments) {
                const processedAttachments = updates.attachments.map(attachment => ({
                    ...attachment,
                    uploadedAt: serverTimestamp(),
                    uploadedBy: userId
                }));
                updates = { ...updates, attachments: processedAttachments };
            }

            // Process development notes if provided
            if (updates.developmentNotes) {
                const processedNotes = updates.developmentNotes.map(note => ({
                    ...note,
                    createdAt: note.createdAt || serverTimestamp(),
                    createdBy: note.createdBy || userId,
                    updatedAt: serverTimestamp()
                }));
                // @ts-ignore
                updates = { ...updates, developmentNotes: processedNotes };
            }

            // Update project
            batch.update(projectRef, {
                ...updates,
                updatedAt: serverTimestamp()
            });

            // Log the update
            const logRef = collection(db, `projects/${projectId}/development_logs`);
            batch.set(doc(logRef), {
                type: 'development_update',
                timestamp: serverTimestamp(),
                userId,
                details: 'Development details updated'
            });

            await batch.commit();
            console.log('ProjectService: Development details updated successfully');
        } catch (error) {
            console.error('ProjectService: Error updating development details:', error);
            throw error;
        }
    }

    static async notifyTeamMembers(data: {
        projectId: string;
        message: string;
        teamMembers: string[];
    }): Promise<void> {
        try {
            // This would typically send notifications to team members
            // For now, just log the notification
            console.log('ProjectService: Notifying team members:', data);
        } catch (error) {
            console.error('ProjectService: Error notifying team members:', error);
            throw error;
        }
    }

    static async createDesignTask(projectId: string, designerId: string, assignedTeam: string[]): Promise<void> {
        try {
            console.log('ProjectService: Creating design task for project:', projectId);

            // Get project details
            const projectDoc = await getDoc(doc(db, this.COLLECTION, projectId));
            if (!projectDoc.exists()) {
                throw new Error('Project not found');
            }

            const projectData = projectDoc.data();

            // Create design task
            const designTaskRef = doc(collection(db, 'design_tasks'));
            const taskData = {
                id: designTaskRef.id,
                projectId,
                projectTitle: projectData.name,
                clientName: projectData.clientName || 'Unknown Client',
                designerId,
                designerName: 'Designer', // This should be fetched from user data
                requirements: projectData.description || 'Design requirements to be specified',
                status: 'pending',
                projectStatus: 'development',
                mockups: [],
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };
            
            console.log('ProjectService: Creating design task with data:', taskData);
            await setDoc(designTaskRef, taskData);

            console.log('ProjectService: Design task created successfully');
        } catch (error) {
            console.error('ProjectService: Error creating design task:', error);
            throw error;
        }
    }

    static async createDeliverableFromFeature(projectId: string, feature: Feature): Promise<void> {
        try {
            console.log('ProjectService: Creating deliverable from feature:', { projectId, featureId: feature.id });

            // Create deliverable in the project's deliverables subcollection
            const deliverableRef = doc(collection(db, `projects/${projectId}/deliverables`));
            const deliverableData = {
                id: deliverableRef.id,
                projectId,
                title: feature.title,
                description: feature.description,
                status: 'pending',
                version: 1,
                demoLink: {
                    url: feature.demoUrl!,
                    description: `Demo for ${feature.title}`
                },
                feedback: [],
                changeHistory: [],
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };

            await setDoc(deliverableRef, deliverableData);

            console.log('ProjectService: Deliverable created from feature successfully');
        } catch (error) {
            console.error('ProjectService: Error creating deliverable from feature:', error);
            throw error;
        }
    }
}