// src/utils/roleRoutes.js
// NEW FILE: one place that decides which dashboard belongs to which role.

// 'faculty' and 'teacher' are the same role (the backend stores it as 'teacher')
export const normalizeRoleName = (role) => {
    const value = String(role || '').trim().toLowerCase();
    if (value === 'faculty' || value === 'teacher') return 'teacher';
    if (value === 'admin') return 'admin';
    if (value === 'student') return 'student';
    return null;
};

const HOME_BY_ROLE = {
    admin: '/admin',
    teacher: '/faculty',
    student: '/student',
};

// Returns the dashboard path for a role, or null for an unknown role (for example 'parent')
export const homeForRole = (role) => HOME_BY_ROLE[normalizeRoleName(role)] || null;