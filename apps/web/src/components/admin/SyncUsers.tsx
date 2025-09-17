import { useState } from 'react';
import { Button } from '../../components/ui/button';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAdminAuth } from '../../context/AdminAuthContext';

export function SyncUsers() {
    const [syncing, setSyncing] = useState(false);
    const { user } = useAdminAuth();

    const handleSync = async () => {
        if (!user) {
            console.error('No user logged in');
            return;
        }

        try {
            setSyncing(true);

            // Update current user's document
            const userRef = doc(db, 'users', user.uid);
            await setDoc(userRef, {
                email: user.email,
                name: user.displayName || user.email?.split('@')[0],
                lastSignInTime: serverTimestamp(),
            }, { merge: true });

            console.log('Successfully updated user data');
        } catch (error) {
            console.error('Error updating user data:', error);
        } finally {
            setSyncing(false);
        }
    };

    return (
        <Button
            onClick={handleSync}
            disabled={syncing}
            variant="outline"
            className="fixed bottom-4 right-4 z-50"
        >
            {syncing ? 'Updating User Data...' : 'Update User Data'}
        </Button>
    );
}