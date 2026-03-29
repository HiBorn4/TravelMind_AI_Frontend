import { Navigate } from 'react-router-dom';
import { useGlobal } from '../context/GlobalContext';

// Component to redirect authenticated users away from login page
const AuthRedirect = ({ children }) => {
    const { user, isInitialized } = useGlobal();

    // Wait for authentication to initialize
    if (!isInitialized) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#EAF892]"></div>
                <span className="ml-3 text-gray-600">Loading...</span>
            </div>
        );
    }

    // If user is authenticated, redirect to their appropriate dashboard
    if (user && user.token) {
        if (user.role === 'super_admin') {
            return <Navigate to="/sadmin/Dashboard" replace />;
        } else if (user.role === 'city_admin') {
            return <Navigate to="/cityAdmin/Dashboard" replace />;
        }
    }

    // User is not authenticated, show the login page
    return children;
};

export default AuthRedirect;