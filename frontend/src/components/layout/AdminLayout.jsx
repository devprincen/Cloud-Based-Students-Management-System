// src/components/layout/AdminLayout.jsx
// NEW FILE: sidebar + header for the ADMIN dashboard (indigo theme).

import DashboardShell from './DashboardShell';

const MENU = [
    { to: '/admin', label: 'Dashboard', end: true },
    { to: '/students', label: 'Students', end: true },
    { to: '/students/add', label: 'Add Student' },
    { to: '/admin/faculty', label: 'Faculty', end: true },
    { to: '/admin/faculty/add', label: 'Add Faculty' },
    { to: '/changePassword', label: 'Change Password' },
];

const THEME = {
    sidebar: 'bg-indigo-900',
    active: 'bg-indigo-600 text-white',
    hover: 'text-indigo-100 hover:bg-indigo-800',
    badge: 'bg-indigo-100 text-indigo-700',
};

function AdminLayout() {
    return <DashboardShell brand="Campus SMS" panelName="Admin Panel" menu={MENU} theme={THEME} />;
}

export default AdminLayout;