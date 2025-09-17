import { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';

interface DashboardLayoutProps {
    children?: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
    const onToggleSidebar = () => {
        // Handle sidebar toggle
    };

    return (
        <div>
            <Outlet context={{ onToggleSidebar }} />
            {children}
        </div>
    );
}
