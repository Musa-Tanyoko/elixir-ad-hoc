import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

// Seed clients
const seedClients = async () => {
    const clientsCollection = collection(db, 'clients');

    const clients = [
        {
            name: 'Acme Corporation',
            email: 'contact@acme.com',
            projectCount: 3,
            lastActive: Timestamp.now()
        },
        {
            name: 'TechStart Inc',
            email: 'admin@techstart.io',
            projectCount: 2,
            lastActive: Timestamp.now()
        },
        {
            name: 'Global Solutions Ltd',
            email: 'info@globalsolutions.com',
            projectCount: 1,
            lastActive: Timestamp.now()
        }
    ];

    for (const client of clients) {
        try {
            const docRef = await addDoc(clientsCollection, client);
            console.log('Added client with ID: ', docRef.id);

            // Add some pending projects for this client
            const projectsCollection = collection(db, 'projects');
            await addDoc(projectsCollection, {
                title: `${client.name} Portal`,
                clientId: docRef.id,
                clientName: client.name,
                submittedAt: Timestamp.now(),
                description: `A comprehensive web portal for ${client.name} with user management, analytics, and reporting features.`,
                status: 'pending',
                requirements: {
                    features: ['User Authentication', 'Dashboard', 'Reports'],
                    timeline: 'Flexible'
                }
            });
        } catch (error) {
            console.error('Error adding client:', error);
        }
    }
};

// Export the seeding function
export const seedTestData = async () => {
    try {
        await seedClients();
        console.log('Successfully seeded test data');
    } catch (error) {
        console.error('Error seeding test data:', error);
    }
};
