// routes/RoleRoute.jsx
// Role-based permission check. Use inside ProtectedRoute:
//   <Route element={<RoleRoute allowedRoles={['admin', 'faculty']} />}> ...pages... </Route>

import { Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

function RoleRoute({ allowedRoles, children }) {
    const { role } = useAuth();

    if (!allowedRoles.includes(role)) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center p-6">
                <div className="max-w-sm text-center">
                    <p className="text-4xl font-semibold text-slate-300">403</p>
                    <h2 className="mt-2 text-base font-semibold text-slate-800">Access denied</h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Your account does not have permission to open this page.
                    </p>
                </div>
            </div>
        );
    }

    return children || <Outlet />;
}

export default RoleRoute;