import { useEffect, useState } from 'react';
import { onSnapshot, collection, query, where, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { Bell, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';

interface Notification {
    id: string;
    type: 'project_assigned' | 'feedback_received' | 'project_approved';
    projectId: string;
    projectTitle: string;
    message: string;
    timestamp: any;
    read: boolean;
}

export function DesignerNotifications() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const { user } = useAuth();

    useEffect(() => {
        if (!user) return;

        // Query notifications for the current user
        const notificationsRef = collection(db, 'notifications');
        const q = query(
            notificationsRef,
            where('userId', '==', user.uid),
            where('role', '==', 'designer'),
            orderBy('timestamp', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const newNotifications = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Notification[];

            setNotifications(newNotifications);
            setUnreadCount(newNotifications.filter(n => !n.read).length);
        });

        return () => unsubscribe();
    }, [user]);

    const markAsRead = async (notificationId: string) => {
        try {
            const { doc, updateDoc } = await import('firebase/firestore');
            const notificationRef = doc(db, 'notifications', notificationId);
            await updateDoc(notificationRef, {
                read: true
            });
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            const { writeBatch, doc } = await import('firebase/firestore');
            const batch = writeBatch(db);
            notifications
                .filter(n => !n.read)
                .forEach(n => {
                    const ref = doc(db, 'notifications', n.id);
                    batch.update(ref, { read: true });
                });
            await batch.commit();
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
        }
    };

    return (
        <div className="relative">
            {/* Notification Bell */}
            <Button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative bg-white/10 text-white hover:bg-white/20"
            >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-purple-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                        {unreadCount}
                    </span>
                )}
            </Button>

            {/* Notifications Panel */}
            <AnimatePresence>
                {showNotifications && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-96 bg-[#0F0B1E]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-xl z-50"
                    >
                        <div className="p-4 border-b border-white/10">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-white">Notifications</h3>
                                {unreadCount > 0 && (
                                    <Button
                                        onClick={markAllAsRead}
                                        variant="ghost"
                                        className="text-sm text-white/70 hover:text-white hover:bg-white/10"
                                    >
                                        Mark all as read
                                    </Button>
                                )}
                            </div>
                        </div>

                        <div className="max-h-96 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="p-4 text-center text-white/50">
                                    No notifications
                                </div>
                            ) : (
                                <div className="divide-y divide-white/10">
                                    {notifications.map((notification) => (
                                        <div
                                            key={notification.id}
                                            className={`p-4 ${!notification.read ? 'bg-white/5' : ''
                                                } hover:bg-white/10 transition-colors duration-200`}
                                            onClick={() => markAsRead(notification.id)}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Badge
                                                            className={getNotificationTypeColor(
                                                                notification.type
                                                            )}
                                                        >
                                                            {formatNotificationType(notification.type)}
                                                        </Badge>
                                                        {!notification.read && (
                                                            <span className="w-2 h-2 bg-purple-500 rounded-full" />
                                                        )}
                                                    </div>
                                                    <p className="text-white mb-1">
                                                        {notification.message}
                                                    </p>
                                                    <p className="text-sm text-white/50">
                                                        {format(
                                                            notification.timestamp.toDate(),
                                                            'MMM d, h:mm a'
                                                        )}
                                                    </p>
                                                </div>
                                                {notification.read && (
                                                    <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function getNotificationTypeColor(type: string) {
    const colors = {
        project_assigned: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
        feedback_received: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
        project_approved: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    } as const;
    return colors[type as keyof typeof colors] || colors.project_assigned;
}

function formatNotificationType(type: string) {
    return type.split('_').map(word =>
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

