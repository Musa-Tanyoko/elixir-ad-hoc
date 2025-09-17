import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

interface AdminPublicRouteProps {
    children: ReactNode;
}

export function AdminPublicRoute({ children }: AdminPublicRouteProps) {
    const { user, loading, isAdmin } = useAdminAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-bg-start to-bg-end flex items-center justify-center">
                <div className="text-white text-xl">Loading...</div>
            </div>
        );
    }

    if (user && isAdmin) {
        // Check if there's a redirect parameter in the URL
        const searchParams = new URLSearchParams(location.search);
        const redirectTo = searchParams.get('redirect');
        
        // If there's a redirect parameter, go there; otherwise go to admin dashboard
        const destination = redirectTo && redirectTo !== '/' ? redirectTo : '/admin';
        return <Navigate to={destination} replace />;
    }

    return <>{children}</>;
}
