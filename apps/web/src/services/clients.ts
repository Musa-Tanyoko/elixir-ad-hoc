import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface Client {
    id: string;
    name: string;
    email: string;
    lastActive: Timestamp;
    projectCount: number;
}

export class ClientService {
    private static readonly COLLECTION = 'clients';

    static async getClientById(clientId: string) {
        try {
            const clientsRef = collection(db, this.COLLECTION);
            const q = query(clientsRef, where('id', '==', clientId));
            const snapshot = await getDocs(q);

            if (snapshot.empty) {
                throw new Error('Client not found');
            }

            const doc = snapshot.docs[0];
            return {
                id: doc.id,
                ...doc.data()
            } as Client;
        } catch (error) {
            console.error('Error fetching client:', error);
            throw error;
        }
    }
}