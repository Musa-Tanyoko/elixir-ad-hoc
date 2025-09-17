import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminNavigation from './AdminNavigation';
import { BackgroundBlob } from '../BackgroundBlob';
import { ErrorBoundary } from '../ErrorBoundary';

export function AdminLayout() {
    const [isNavExpanded, setIsNavExpanded] = useState(false);

    return (
        <div className="min-h-screen w-full relative overflow-hidden">
            {/* Gradient Background */}
            <div
                className="fixed inset-0 z-0"
                style={{
                    background: 'linear-gradient(45deg, #11072a 0%, #6e0376 100%)'
                }}
            />

            <BackgroundBlob />

            {/* Navigation Component */}
            <AdminNavigation
                isExpanded={isNavExpanded}
                onToggle={() => setIsNavExpanded(!isNavExpanded)}
            />

            {/* Main Content */}
            <main
                className={`
                    relative z-20 min-h-screen transition-all duration-300
                    ${isNavExpanded ? 'ml-80' : 'ml-20'}
                `}
            >
                <ErrorBoundary>
                    <Outlet />
                </ErrorBoundary>
            </main>
        </div>
    );
}