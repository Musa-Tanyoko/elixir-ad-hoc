import { collection, doc, getDoc, setDoc, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface Setting {
    id: string;
    name: string;
    description: string;
    category: 'general' | 'notifications' | 'security' | 'integrations';
    type: 'boolean' | 'string' | 'number' | 'select';
    value: boolean | string | number;
    isEditable: boolean;
    options?: string[];
}

export class SettingsService {
    private static readonly COLLECTION = 'settings';

    static async getSettings(userId: string): Promise<Setting[]> {
        const docRef = doc(db, 'users', userId, this.COLLECTION, 'user_settings');
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
            // Return default settings if none exist
            return this.getDefaultSettings();
        }

        return docSnap.data().settings;
    }

    static async updateSetting(userId: string, settingId: string, value: boolean | string | number): Promise<void> {
        const docRef = doc(db, 'users', userId, this.COLLECTION, 'user_settings');
        const docSnap = await getDoc(docRef);

        let settings = docSnap.exists() ? docSnap.data().settings : this.getDefaultSettings();

        settings = settings.map((setting: Setting) =>
            setting.id === settingId ? { ...setting, value } : setting
        );

        await setDoc(docRef, { settings }, { merge: true });
    }

    static subscribeToSettings(userId: string, callback: (settings: Setting[]) => void) {
        const docRef = doc(db, 'users', userId, this.COLLECTION, 'user_settings');

        return onSnapshot(docRef, (snapshot) => {
            if (!snapshot.exists()) {
                callback(this.getDefaultSettings());
                return;
            }
            callback(snapshot.data().settings);
        });
    }

    private static getDefaultSettings(): Setting[] {
        return [
            {
                id: 'theme',
                name: 'Theme',
                description: 'Choose your preferred theme',
                category: 'general',
                type: 'select',
                value: 'dark',
                isEditable: true,
                options: ['light', 'dark', 'system']
            },
            {
                id: 'notifications',
                name: 'Enable Notifications',
                description: 'Receive notifications about project updates',
                category: 'notifications',
                type: 'boolean',
                value: true,
                isEditable: true
            },
            {
                id: 'autoSave',
                name: 'Auto Save',
                description: 'Automatically save changes',
                category: 'general',
                type: 'boolean',
                value: true,
                isEditable: true
            },
            {
                id: 'twoFactorAuth',
                name: 'Two-Factor Authentication',
                description: 'Enable two-factor authentication for added security',
                category: 'security',
                type: 'boolean',
                value: false,
                isEditable: true
            },
            {
                id: 'sessionTimeout',
                name: 'Session Timeout',
                description: 'Minutes until session expires',
                category: 'security',
                type: 'number',
                value: 30,
                isEditable: true
            }
        ];
    }
}
