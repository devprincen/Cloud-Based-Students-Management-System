// utils/roles.js
// Single place for role names and "who can use what". Used by the route guards and the sidebar.

export const ROLES = {
    ADMIN: 'admin',
    FACULTY: 'faculty',
    STUDENT: 'student',
};

export const DB_TEACHER_ROLE = 'teacher';

export const ROLE_LABELS = {
    admin: 'Admin',
    faculty: 'Faculty / Teacher',
    teacher: 'Faculty / Teacher',
    student: 'Student',
};

// Page that opens right after login, per role
export const ROLE_HOME = {
    admin: '/students',
    faculty: '/attendance',
    teacher: '/faculty',
    student: '/marks',
};

const { ADMIN, FACULTY, STUDENT } = ROLES;
const TEACHER = DB_TEACHER_ROLE;
export const ALL_ROLES = [ADMIN, FACULTY, TEACHER, STUDENT];

// Feature -> roles that are allowed to use it.
// NOTE: this only controls what the UI shows. The backend must enforce the same rules.
export const ACCESS = {
    viewStudents: [ADMIN, FACULTY, TEACHER],
    manageStudents: [ADMIN], // add, edit and deactivate students
    markAttendance: [ADMIN, FACULTY, TEACHER],
    viewAttendance: ALL_ROLES,
    enterMarks: [ADMIN, FACULTY, TEACHER],
    viewMarks: ALL_ROLES,
    viewCourses: ALL_ROLES,
    manageCourses: [ADMIN],
};