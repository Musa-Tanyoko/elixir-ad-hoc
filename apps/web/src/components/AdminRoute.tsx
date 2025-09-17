import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

interface AdminRouteProps {
    children: ReactNode;
}

export function AdminRoute({ children }: AdminRouteProps) {
    const { user, loading, isAdmin } = useAdminAuth();
    const location = useLocation();

    if (loading) {
        console.log('AdminRoute: Loading...');
        return (
            <div className="min-h-screen bg-gradient-to-br from-bg-start to-bg-end flex items-center justify-center">
                <div className="text-white text-xl">Loading...</div>
            </div>
        );
    }

    console.log('AdminRoute: User:', user?.email);
    console.log('AdminRoute: Is Admin:', isAdmin);

    if (!user || !isAdmin) {
        console.log('AdminRoute: Not authenticated or not admin, redirecting to login');
        // Preserve the intended destination URL as a redirect parameter
        const redirectTo = location.pathname + location.search;
        return <Navigate to={`/login?redirect=${encodeURIComponent(redirectTo)}`} replace />;
    }

    console.log('AdminRoute: Rendering children');
    return <>{children}</>;
}