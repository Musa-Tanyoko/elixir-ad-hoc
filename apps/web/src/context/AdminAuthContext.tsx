import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
    signInWithEmailAndPassword,
    signOut as firebaseSignOut,
    onAuthStateChanged,
    User
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { isAdmin } from '../utils/adminAuth';

interface AdminAuthContextType {
    user: User | null;
    loading: boolean;
    isAdmin: boolean;
    isDesigner: boolean;
    isDeveloper: boolean;
    isAuthReady: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
    checkAdminStatus: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | null>(null);

export function useAdminAuth() {
    const context = useContext(AdminAuthContext);
    if (!context) {
        throw new Error('useAdminAuth must be used within an AdminAuthProvider');
    }
    return context;
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isAdminUser, setIsAdminUser] = useState(false);
    const [isDesignerUser, setIsDesignerUser] = useState(false);
    const [isDeveloperUser, setIsDeveloperUser] = useState(false);
    const [isAuthReady, setIsAuthReady] = useState(false);

    useEffect(() => {
        console.log('AdminAuthContext: Setting up auth listener');
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            console.log('AdminAuthContext: Auth state changed:', currentUser?.email);
            setUser(currentUser);
            const adminStatus = currentUser ? isAdmin(currentUser.email || null) : false;
            console.log('AdminAuthContext: Is admin?', adminStatus);
            setIsAdminUser(adminStatus);
            // For now, set designer and developer status based on admin status
            // In a real app, you'd have separate role checks
            setIsDesignerUser(adminStatus);
            setIsDeveloperUser(adminStatus);
            setLoading(false);
            setIsAuthReady(true);
        });

        return () => unsubscribe();
    }, []);

    const signIn = async (email: string, password: string) => {
        try {
            if (!email) throw new Error('Email is required');
            if (!isAdmin(email)) throw new Error('Not authorized as admin');

            console.log('AdminAuthContext: Attempting to sign in:', email);
            await signInWithEmailAndPassword(auth, email, password);
            console.log('AdminAuthContext: Signed in successfully');
        } catch (error: any) {
            console.error('Error signing in:', error);
            throw error;
        }
    };

    const signOut = async () => {
        try {
            await firebaseSignOut(auth);
        } catch (error) {
            console.error('Error signing out:', error);
            throw error;
        }
    };

    const checkAdminStatus = async () => {
        // Refresh admin status
        if (user) {
            const adminStatus = isAdmin(user.email || null);
            setIsAdminUser(adminStatus);
            setIsDesignerUser(adminStatus);
            setIsDeveloperUser(adminStatus);
        }
    };

    const value = {
        user,
        loading,
        isAdmin: isAdminUser,
        isDesigner: isDesignerUser,
        isDeveloper: isDeveloperUser,
        isAuthReady,
        signIn,
        signOut,
        checkAdminStatus,
    };

    return (
        <AdminAuthContext.Provider value={value}>
            {children}
        </AdminAuthContext.Provider>
    );
}