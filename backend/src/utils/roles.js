// utils/roles.js
// Single place for role names and "who can use what". Used by the route guards and the sidebar.

export const ROLES = {
    ADMIN: 'admin',
    FACULTY: 'faculty',
    STUDENT: 'student',
};

// CHANGED (NEW): the database and the login response call a faculty member 'teacher',
// while the frontend (ROLES.FACULTY) calls them 'faculty'. This constant is that database name.
// ROLES itself is NOT changed, so nothing that loops over ROLES will break.
export const DB_TEACHER_ROLE = 'teacher';

export const ROLE_LABELS = {
    admin: 'Admin',
    faculty: 'Faculty / Teacher',
    teacher: 'Faculty / Teacher', // CHANGED: so the label also works for the 'teacher' role from the backend
    student: 'Student',
};

// Page that opens right after login, per role
// CHANGED: these now point to each role's own dashboard (login itself uses utils/roleRoutes.js)
export const ROLE_HOME = {
    admin: '/admin',
    faculty: '/faculty',
    teacher: '/faculty', // CHANGED: 'teacher' is what the backend sends, so it needs its own entry
    student: '/student',
};

const { ADMIN, FACULTY, STUDENT } = ROLES;
const TEACHER = DB_TEACHER_ROLE; // CHANGED: used below next to FACULTY

// CHANGED: includes 'teacher' too, so a faculty member logged in from the backend matches
export const ALL_ROLES = [ADMIN, FACULTY, TEACHER, STUDENT];

// Feature -> roles that are allowed to use it.
// NOTE: this only controls what the UI shows. The backend must enforce the same rules.
// CHANGED: wherever FACULTY was allowed, TEACHER is allowed too (same people, different name).
export const ACCESS = {
    viewStudents: [ADMIN, FACULTY, TEACHER],
    manageStudents: [ADMIN], // add, edit and deactivate students
    // CHANGED: attendance, marks and courses are handled by the FACULTY only (not the admin).
    // Students can only view their own attendance and marks, and the courses.
    markAttendance: [FACULTY, TEACHER],
    viewAttendance: [FACULTY, TEACHER, STUDENT],
    enterMarks: [FACULTY, TEACHER],
    viewMarks: [FACULTY, TEACHER, STUDENT],
    viewCourses: [FACULTY, TEACHER, STUDENT],
    manageCourses: [FACULTY, TEACHER],
};