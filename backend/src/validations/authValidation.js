// validations/authValidation.js
// Input checks for the auth routes. Every function is a middleware:
// if the input is wrong we send 400 from here, otherwise we call next().

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_ROLES = ['admin', 'teacher', 'student', 'parent'];

const normalizeRole = (value) => {
    if (typeof value !== 'string') return null;
    const v = value.trim().toLowerCase();
    if (v === 'student') return 'student';
    if (v === 'faculty' || v === 'teacher') return 'teacher';
    if (v === 'admin') return 'admin';
    return null;
};

// Password rule: at least 8 characters, one letter and one number
const passwordProblems = (pw) => {
    const problems = [];
    if (typeof pw !== 'string' || pw.length < 8) problems.push('Password must be at least 8 characters long');
    else {
        if (!/[A-Za-z]/.test(pw)) problems.push('Password must contain at least one letter');
        if (!/\d/.test(pw)) problems.push('Password must contain at least one number');
    }
    return problems;
};

const fail = (res, errors) => res.status(400).json({ message: 'Validation failed', errors });

// Always lowercase + trim the email before passing it on (avoids duplicate accounts)
const normalizeEmail = (req) => {
    if (typeof req.body.email === 'string') req.body.email = req.body.email.trim().toLowerCase();
};

const validateRegister = (req, res, next) => {
    normalizeEmail(req);

    const { name, email, password } = req.body;
    const errors = [];

    const role = normalizeRole(req.body.role);
    if (!role) errors.push('Please select a valid role (student, faculty or admin)');
    req.body.role = role;

    if (!name || String(name).trim().length < 2) errors.push('Name must be at least 2 characters long');
    if (!email || !EMAIL_RE.test(email)) errors.push('Email format is not valid');
    
    errors.push(...passwordProblems(password));
    if (errors.length) return fail(res, errors);
    next();
};

const validateLogin = (req, res, next) => {
    normalizeEmail(req);
    const { email, password } = req.body;
    if (!email || !password) return fail(res, ['Email and password are required']);
    next();
};

const validateChangePassword = (req, res, next) => {
    const { currentPassword, newPassword } = req.body;
    const errors = [];
    if (!currentPassword) errors.push('Current password is required');
    errors.push(...passwordProblems(newPassword));
    if (currentPassword && newPassword && currentPassword === newPassword) {
        errors.push('New password must be different from the old one');
    }
    if (errors.length) return fail(res, errors);
    next();
};

// Admin creates a new user (any role)
const validateAdminCreateUser = (req, res, next) => {
    normalizeEmail(req);
    const { name, email, password, role, student_id } = req.body;
    const errors = [];
    if (!name || String(name).trim().length < 2) errors.push('Name must be at least 2 characters long');
    if (!email || !EMAIL_RE.test(email)) errors.push('Email format is not valid');
    if (!ALLOWED_ROLES.includes(role)) errors.push(`Role must be one of: ${ALLOWED_ROLES.join(', ')}`);
    if (student_id !== undefined && student_id !== null && !Number.isInteger(Number(student_id))) {
        errors.push('student_id must be a number');
    }
    errors.push(...passwordProblems(password));
    if (errors.length) return fail(res, errors);
    next();
};

// Admin edits a user - only the fields that were sent are checked
const validateAdminUpdateUser = (req, res, next) => {
    const { name, role, student_id, is_active } = req.body;
    const errors = [];
    if (name !== undefined && String(name).trim().length < 2) errors.push('Name must be at least 2 characters long');
    if (role !== undefined && !ALLOWED_ROLES.includes(role)) errors.push(`Role must be one of: ${ALLOWED_ROLES.join(', ')}`);
    if (student_id !== undefined && student_id !== null && !Number.isInteger(Number(student_id))) {
        errors.push('student_id must be a number or null');
    }
    if (is_active !== undefined && ![true, false, 0, 1].includes(is_active)) {
        errors.push('is_active must be true or false');
    }
    if (errors.length) return fail(res, errors);
    next();
};

const validateAdminResetPassword = (req, res, next) => {
    const errors = passwordProblems(req.body.newPassword);
    if (errors.length) return fail(res, errors);
    next();
};

module.exports = {
    ALLOWED_ROLES,
    normalizeRole,
    validateRegister,
    validateLogin,
    validateChangePassword,
    validateAdminCreateUser,
    validateAdminUpdateUser,
    validateAdminResetPassword,
};