import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAdminAuth } from '../context/AdminAuthContext';

interface PublicRouteProps {
    children: ReactNode;
}

export function PublicRoute({ children }: PublicRouteProps) {
    const { user, loading } = useAuth();
    const { isAdmin, loading: adminLoading } = useAdminAuth();
    const location = useLocation();

    if (loading || adminLoading) {
        return <div>Loading...</div>;
    }

    if (user) {
        // Check if there's a redirect parameter in the URL
        const searchParams = new URLSearchParams(location.search);
        const redirectTo = searchParams.get('redirect');
        
        // If there's a redirect parameter, go there
        if (redirectTo && redirectTo !== '/') {
            return <Navigate to={redirectTo} replace />;
        }
        
        // Otherwise, redirect based on user type
        const destination = isAdmin ? '/admin' : '/home';
        return <Navigate to={destination} replace />;
    }

    return <>{children}</>;
}
