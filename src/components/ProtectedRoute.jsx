import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useGlobal } from '../context/GlobalContext';

// Loading component for initialization
const LoadingSpinner = () => (
    <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#EAF892]"></div>
        <span className="ml-3 text-gray-600">Loading...</span>
    </div>
);

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { user, isInitialized } = useGlobal();
    const location = useLocation();

    // Wait for authentication to initialize
    if (!isInitialized) {
        return <LoadingSpinner />;
    }

    // If user is not authenticated, redirect to login
    if (!user || !user.token) {
        return <Navigate to="/" state={{ from: location }} replace />;
    }

    // If user role is not in allowed roles, redirect to appropriate dashboard
    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        // Redirect to the appropriate dashboard based on user role
        if (user.role === 'super_admin') {
            return <Navigate to="/sadmin/Dashboard" replace />;
        } else if (user.role === 'city_admin') {
            return <Navigate to="/cityAdmin/Dashboard" replace />;
        } else {
            // Unknown role, redirect to login
            return <Navigate to="/" replace />;
        }
    }

    // User is authenticated and has correct role
    return children;
};

export default ProtectedRoute;