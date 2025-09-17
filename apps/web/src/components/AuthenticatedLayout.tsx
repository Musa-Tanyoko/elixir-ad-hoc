import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import LeftNavigation from './LeftNavigation';
import { ScrollProgress } from './ScrollProgress';
import { BackgroundBlob } from './BackgroundBlob';

export function AuthenticatedLayout() {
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

            {/* Navigation Components */}
            <LeftNavigation
                isExpanded={isNavExpanded}
                onToggle={() => setIsNavExpanded(!isNavExpanded)}
            />
            <ScrollProgress />

            {/* Main Content */}
            <main className={`relative z-20 min-h-screen ${isNavExpanded ? 'ml-80' : 'ml-20'} transition-all duration-300`}>
                <Outlet context={{ onToggleSidebar: () => setIsNavExpanded(!isNavExpanded), isNavExpanded }} />
            </main>
        </div>
    );
}
