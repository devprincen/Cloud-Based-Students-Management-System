// src/components/layout/StudentLayout.jsx
// NEW FILE: sidebar + header for the STUDENT dashboard (sky theme).

import DashboardShell from './DashboardShell';
import useAuth from '../../hooks/useAuth';

const THEME = {
    sidebar: 'bg-sky-800',
    active: 'bg-sky-600 text-white',
    hover: 'text-sky-100 hover:bg-sky-700',
    badge: 'bg-sky-100 text-sky-700',
};

function StudentLayout() {
    const { user } = useAuth();

    // "My Profile" opens the student's own record. It needs student_id from the logged-in user.
    const menu = [
        { to: '/student', label: 'Dashboard', end: true },
        user?.student_id
            ? { to: `/students/${user.student_id}`, label: 'My Profile' }
            : { label: 'My Profile', soon: true },
        { label: 'Attendance', soon: true },
        { label: 'Marks & Results', soon: true },
        { label: 'Documents', soon: true },
        { to: '/changePassword', label: 'Change Password' },
    ];

    return <DashboardShell brand="Campus SMS" panelName="Student Panel" menu={menu} theme={THEME} />;
}

export default StudentLayout;