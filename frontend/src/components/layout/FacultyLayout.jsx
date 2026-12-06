// src/components/layout/FacultyLayout.jsx
// NEW FILE: sidebar + header for the FACULTY / TEACHER dashboard (emerald theme).
// Items marked soon: true are shown greyed out. Change them to a real `to` path when the page is ready.

import DashboardShell from './DashboardShell';

const MENU = [
    { to: '/faculty', label: 'Dashboard', end: true },
    { label: 'Attendance', soon: true },
    { label: 'Marks & Results', soon: true },
    { label: 'Subjects', soon: true },
    { to: '/changePassword', label: 'Change Password' },
];

const THEME = {
    sidebar: 'bg-emerald-900',
    active: 'bg-emerald-600 text-white',
    hover: 'text-emerald-100 hover:bg-emerald-800',
    badge: 'bg-emerald-100 text-emerald-700',
};

function FacultyLayout() {
    return <DashboardShell brand="Campus SMS" panelName="Faculty Panel" menu={MENU} theme={THEME} />;
}

export default FacultyLayout;