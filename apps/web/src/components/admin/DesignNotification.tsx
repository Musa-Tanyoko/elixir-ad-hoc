import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BellIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'error';
    timestamp: Date;
}

export function DesignNotification() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [showNotifications, setShowNotifications] = useState(false);

    // Mock notification system
    useEffect(() => {
        // Simulate receiving notifications
        const mockNotification = {
            id: Date.now().toString(),
            title: 'New Design Review',
            message: 'Client has provided feedback on Mobile App UI Design',
            type: 'info' as const,
            timestamp: new Date()
        };

        setNotifications(prev => [...prev, mockNotification]);

        // Clear notifications after some time
        const timer = setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== mockNotification.id));
        }, 5000);

        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="fixed top-4 right-4 z-50">
            {/* Notification Bell */}
            <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
            >
                <BellIcon className="w-6 h-6 text-white" />
                {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-xs flex items-center justify-center rounded-full">
                        {notifications.length}
                    </span>
                )}
            </button>

            {/* Notification Panel */}
            <AnimatePresence>
                {showNotifications && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="absolute top-14 right-0 w-80 bg-gray-900/95 backdrop-blur-xl rounded-xl border border-white/10 shadow-2xl"
                    >
                        <div className="p-4 border-b border-white/10">
                            <h3 className="text-white font-medium">Notifications</h3>
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="p-4 text-white/60 text-center">
                                    No new notifications
                                </div>
                            ) : (
                                <div className="divide-y divide-white/10">
                                    {notifications.map(notification => (
                                        <motion.div
                                            key={notification.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="p-4 hover:bg-white/5 transition-colors"
                                        >
                                            <div className="flex justify-between items-start">
                                                <h4 className="text-white font-medium">
                                                    {notification.title}
                                                </h4>
                                                <button
                                                    onClick={() => setNotifications(prev =>
                                                        prev.filter(n => n.id !== notification.id)
                                                    )}
                                                    className="text-white/40 hover:text-white/60"
                                                >
                                                    <XMarkIcon className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <p className="text-white/60 text-sm mt-1">
                                                {notification.message}
                                            </p>
                                            <p className="text-white/40 text-xs mt-2">
                                                {notification.timestamp.toLocaleTimeString()}
                                            </p>
                                        </motion.div>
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
