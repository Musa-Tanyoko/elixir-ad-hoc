import { addDoc, collection, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

async function addTestProject() {
    try {
        const projectsRef = collection(db, 'projects');
        const now = Timestamp.now();

        const testProject = {
            title: 'Test Project',
            description: 'This is a test project to verify the admin dashboard',
            clientId: 'test-client-id',
            clientName: 'Test Client',
            status: 'pending',
            priority: 'high',
            submittedAt: now,
            updatedAt: now,
            requirements: ['Requirement 1', 'Requirement 2'],
            tags: ['test', 'demo'],
        };

        const docRef = await addDoc(projectsRef, testProject);
        console.log('Test project added with ID:', docRef.id);
    } catch (error) {
        console.error('Error adding test project:', error);
    }
}

addTestProject();
