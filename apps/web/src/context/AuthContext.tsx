import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut as firebaseSignOut,
    onAuthStateChanged,
    updateProfile,
    User,
    setPersistence,
    browserLocalPersistence,
    browserSessionPersistence
} from 'firebase/auth';
import { auth } from '../lib/firebase';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    signup: (name: string, email: string, password: string) => Promise<void>;
    login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                try {
                    await user.reload();
                    setUser(user);
                    console.log('Auth state changed: User logged in -', user.email);
                } catch (error) {
                    console.error('Error reloading user:', error);
                    setUser(null);
                }
            } else {
                console.log('Auth state changed: No user');
                setUser(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signup = async (name: string, email: string, password: string) => {
        try {
            console.log('Attempting signup for:', email);

            // Always use local persistence for signup
            await setPersistence(auth, browserLocalPersistence);

            const { user } = await createUserWithEmailAndPassword(auth, email, password);
            console.log('User created successfully:', user.email);

            await updateProfile(user, { displayName: name });
            console.log('Profile updated with name:', name);
        } catch (error: any) {
            console.error('Error signing up:', error);
            throw error;
        }
    };

    const login = async (email: string, password: string, rememberMe = true) => {
        try {
            console.log('Attempting login for:', email);

            // Set persistence based on remember me option
            const persistenceType = rememberMe ? browserLocalPersistence : browserSessionPersistence;
            await setPersistence(auth, persistenceType);

            const result = await signInWithEmailAndPassword(auth, email, password);
            console.log('Login successful for:', result.user.email);
        } catch (error: any) {
            console.error('Login error:', error.code, error.message);

            // Provide more specific error messages
            switch (error.code) {
                case 'auth/invalid-credential':
                    throw new Error('Invalid email or password. Please check your credentials and try again.');
                case 'auth/user-not-found':
                    throw new Error('No account found with this email. Please sign up first.');
                case 'auth/wrong-password':
                    throw new Error('Incorrect password. Please try again.');
                case 'auth/too-many-requests':
                    throw new Error('Too many failed attempts. Please try again later.');
                default:
                    throw error;
            }
        }
    };

    const signOut = async () => {
        try {
            console.log('Attempting sign out');
            await firebaseSignOut(auth);
            console.log('Sign out successful');
        } catch (error) {
            console.error('Sign out error:', error);
            throw error;
        }
    };

    const value = {
        user,
        loading,
        signup,
        login,
        signOut,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}