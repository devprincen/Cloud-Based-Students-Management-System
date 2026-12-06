// utils/roles.js

const ROLES = Object.freeze({
    ADMIN: 'admin',
    TEACHER: 'teacher',
    STUDENT: 'student',
    PARENT: 'parent',
});

const ALL_ROLES = Object.values(ROLES);                 // ['admin', 'teacher', 'student', 'parent']
const STAFF_ROLES = [ROLES.ADMIN, ROLES.TEACHER];       // college staff: list dekh sakte hain
const FAMILY_ROLES = [ROLES.STUDENT, ROLES.PARENT];     // sirf apna linked student dekh sakte hain

const isValidRole = (role) => ALL_ROLES.includes(role);

module.exports = {
    ROLES,
    ...ROLES, // { ADMIN, TEACHER, STUDENT, PARENT } seedha bhi mil jaye
    ALL_ROLES,
    ALLOWED_ROLES: ALL_ROLES, // authValidation.js wala purana naam
    STAFF_ROLES,
    FAMILY_ROLES,
    isValidRole,
};