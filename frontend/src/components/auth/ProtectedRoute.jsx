// src/components/auth/ProtectedRoute.jsx
// NEW FILE: blocks pages for people who are not logged in, and for roles that are not allowed.
//
// Usage:
//   <ProtectedRoute allowedRoles={['admin']}>...</ProtectedRoute>   -> only admin
//   <ProtectedRoute>...</ProtectedRoute>                            -> any logged-in user

import { Navigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { homeForRole, normalizeRoleName } from '../../utils/roleRoutes';

function ProtectedRoute({ allowedRoles, children }) {
    const { isAuthenticated, user } = useAuth();
    const location = useLocation();

    // Not logged in: go to login and remember the page they wanted
    if (!isAuthenticated) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    // Logged in but wrong role: send them to their own dashboard
    const role = normalizeRoleName(user?.role);
    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to={homeForRole(role) || '/login'} replace />;
    }

    return children;
}

export default ProtectedRoute;