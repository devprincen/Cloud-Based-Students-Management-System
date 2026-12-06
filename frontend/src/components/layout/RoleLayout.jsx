// src/components/layout/RoleLayout.jsx
// NEW FILE: for pages that several roles can open (for example a student profile).
// It shows the Admin, Faculty or Student layout depending on who is logged in,
// so each person keeps seeing their own sidebar and header.

import { Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { normalizeRoleName } from '../../utils/roleRoutes';
import AdminLayout from './AdminLayout';
import FacultyLayout from './FacultyLayout';
import StudentLayout from './StudentLayout';

function RoleLayout() {
    const { user } = useAuth();
    const role = normalizeRoleName(user?.role);

    if (role === 'admin') return <AdminLayout />;
    if (role === 'teacher') return <FacultyLayout />;
    if (role === 'student') return <StudentLayout />;

    return <Navigate to="/login" replace />;
}

export default RoleLayout;