import {
    collection,
    query,
    orderBy,
    doc,
    updateDoc,
    serverTimestamp,
    onSnapshot,
    Timestamp,
    addDoc,
    deleteDoc,
    arrayUnion,
    FirestoreError
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface TeamMember {
    id: string;
    name: string;
    email: string;
    role: string;
    status: 'active' | 'away' | 'offline';
    avatar?: string;
    projects?: string[];
    skills?: string[];
    joinedAt: Timestamp;
    lastActive: Timestamp;
}

export class TeamService {
    private static readonly COLLECTION = 'team_members';

    static subscribeToTeamMembers(
        callback: (members: TeamMember[]) => void,
        onError: (error: Error) => void
    ): () => void {
        console.log('TeamService: Setting up team members subscription');

        const q = query(
            collection(db, this.COLLECTION),
            orderBy('name', 'asc')
        );

        return onSnapshot(
            q,
            {
                next: (snapshot) => {
                    const members = snapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    })) as TeamMember[];
                    console.log('TeamService: Received team members:', members.length);
                    callback(members);
                },
                error: (error: FirestoreError) => {
                    console.error('TeamService: Subscription error:', error);
                    if (error.code === 'permission-denied') {
                        onError(new Error('You do not have permission to view team members'));
                    } else {
                        onError(error);
                    }
                }
            }
        );
    }

    static async addTeamMember(member: Omit<TeamMember, 'id' | 'joinedAt' | 'lastActive'>): Promise<string> {
        try {
            console.log('TeamService: Adding new team member:', { ...member, password: '[REDACTED]' });

            // Validate required fields
            if (!member.name || !member.email || !member.role) {
                throw new Error('Missing required fields');
            }

            // Create the new team member document
            const docRef = await addDoc(collection(db, this.COLLECTION), {
                ...member,
                joinedAt: serverTimestamp(),
                lastActive: serverTimestamp(),
                status: 'active'
            });

            console.log('TeamService: Successfully added team member with ID:', docRef.id);
            return docRef.id;
        } catch (error) {
            console.error('TeamService: Error adding team member:', error);

            if (error instanceof FirestoreError) {
                if (error.code === 'permission-denied') {
                    throw new Error('You do not have permission to add team members. Please ensure you are logged in with an admin account (@hytel.io email).');
                }
            }

            throw error;
        }
    }

    static async updateMemberStatus(
        memberId: string,
        status: TeamMember['status']
    ): Promise<void> {
        try {
            console.log('TeamService: Updating member status:', { memberId, status });

            const memberRef = doc(db, this.COLLECTION, memberId);
            await updateDoc(memberRef, {
                status,
                lastActive: serverTimestamp()
            });

            console.log('TeamService: Successfully updated member status');
        } catch (error) {
            console.error('TeamService: Error updating member status:', error);

            if (error instanceof FirestoreError && error.code === 'permission-denied') {
                throw new Error('You do not have permission to update team member status');
            }

            throw error;
        }
    }

    static async updateMemberDetails(
        memberId: string,
        updates: Partial<TeamMember>
    ): Promise<void> {
        try {
            console.log('TeamService: Updating member details:', { memberId, updates });

            const memberRef = doc(db, this.COLLECTION, memberId);
            await updateDoc(memberRef, {
                ...updates,
                updatedAt: serverTimestamp()
            });

            console.log('TeamService: Successfully updated member details');
        } catch (error) {
            console.error('TeamService: Error updating member details:', error);

            if (error instanceof FirestoreError && error.code === 'permission-denied') {
                throw new Error('You do not have permission to update team member details');
            }

            throw error;
        }
    }

    static async removeMember(memberId: string): Promise<void> {
        try {
            console.log('TeamService: Removing team member:', memberId);

            const memberRef = doc(db, this.COLLECTION, memberId);
            await deleteDoc(memberRef);

            console.log('TeamService: Successfully removed team member');
        } catch (error) {
            console.error('TeamService: Error removing team member:', error);

            if (error instanceof FirestoreError && error.code === 'permission-denied') {
                throw new Error('You do not have permission to remove team members');
            }

            throw error;
        }
    }

    static async assignToProject(
        memberId: string,
        projectId: string
    ): Promise<void> {
        try {
            console.log('TeamService: Assigning member to project:', { memberId, projectId });

            const memberRef = doc(db, this.COLLECTION, memberId);
            const projectRef = doc(db, 'projects', projectId);

            // Update both the team member and project documents
            await Promise.all([
                updateDoc(memberRef, {
                    projects: arrayUnion(projectId),
                    updatedAt: serverTimestamp()
                }),
                updateDoc(projectRef, {
                    assignedTeam: arrayUnion(memberId),
                    updatedAt: serverTimestamp()
                })
            ]);

            console.log('TeamService: Successfully assigned member to project');
        } catch (error) {
            console.error('TeamService: Error assigning member to project:', error);

            if (error instanceof FirestoreError && error.code === 'permission-denied') {
                throw new Error('You do not have permission to assign team members to projects');
            }

            throw error;
        }
    }
}