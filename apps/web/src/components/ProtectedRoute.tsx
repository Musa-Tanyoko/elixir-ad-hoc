import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
    children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <div>Loading...</div>;
    }

    if (!user) {
        // Redirect to landing page with the intended destination preserved
        const redirectPath = location.pathname !== '/' ? `/?redirect=${encodeURIComponent(location.pathname)}` : '/';
        return <Navigate to={redirectPath} replace />;
    }

    return <>{children}</>;
}
