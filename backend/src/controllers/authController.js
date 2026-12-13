// controllers/authController.js

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
// CHANGED: faculty and admin models added (students are still found through userModel.findStudentByEmail)
const facultyModel = require('../models/facultyModel');
const adminModel = require('../models/adminModel');
const { logAudit } = require('../utils/audit');
// CHANGED: normalizeRole is used by the login tab check below
const { normalizeRole } = require('../validations/authValidation');

const MAX_FAILED = Number(process.env.LOGIN_MAX_ATTEMPTS) || 5;
const LOCK_MINUTES = Number(process.env.LOGIN_LOCK_MINUTES) || 15;

const generateToken = (user) =>
    jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    });

// CHANGED: faculty_id and admin_id are returned too
const publicUser = (u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    student_id: u.student_id,
    faculty_id: u.faculty_id,
    admin_id: u.admin_id,
});

// CHANGED (NEW): one entry per role. Register looks in the matching table only:
//   student -> students table, teacher -> faculty table, admin -> admins table.
// This is why a faculty or admin registering never touches (or errors on) the students table.
const PROFILES = {
    student: {
        label: 'student',
        idField: 'student_id',
        findByEmail: (email) => userModel.findStudentByEmail(email),
        findAccount: (id) => userModel.findStudentAccount(id),
    },
    teacher: {
        label: 'faculty',
        idField: 'faculty_id',
        findByEmail: (email) => facultyModel.findFacultyByEmail(email),
        findAccount: (id) => userModel.findFacultyAccount(id),
    },
    admin: {
        label: 'admin',
        idField: 'admin_id',
        findByEmail: (email) => adminModel.findAdminByEmail(email),
        findAccount: (id) => userModel.findAdminAccount(id),
    },
};

// 1. One-time register for student / faculty / admin.
// The person must ALREADY exist in their table (added by the admin) with the same email.
const register = async (req, res) => {
    try {
        // CHANGED: role comes from the validation middleware ('student' | 'teacher' | 'admin')
        const { name, email, password, role } = req.body;

        const profile = PROFILES[role];
        if (!profile) {
            return res.status(400).json({ message: 'Please select a valid role.' });
        }

        // CHANGED: look in the table that belongs to the selected role
        const record = await profile.findByEmail(email);

        // CHANGED: error is in English and names the selected role,
        // so a faculty/admin never sees the "student record" message
        if (!record || record.status !== 'active') {
            return res.status(400).json({
                message: `No active ${profile.label} record found for this email. Please contact the admin.`,
            });
        }

        if (await userModel.findUserByEmail(email)) {
            return res.status(409).json({ message: 'An account with this email already exists. Please log in.' });
        }
        // CHANGED: "register only once" - one profile can have only one login account
        if (await profile.findAccount(record.id)) {
            return res.status(409).json({
                message: `This ${profile.label} has already registered. Each person can register only once.`,
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const cleanName = String(name).trim();

        const userId = await userModel.createUser({
            name: cleanName,
            email,
            password: hashedPassword,
            role, // CHANGED: no longer always 'student'
            [profile.idField]: record.id, // CHANGED: links the account to student_id / faculty_id / admin_id
        });

        await logAudit(req, 'REGISTER', userId, `${profile.label} ${email}`);

        const user = {
            id: userId,
            name: cleanName,
            email,
            role,
            student_id: null,
            faculty_id: null,
            admin_id: null,
            [profile.idField]: record.id,
        };
        res.status(201).json({ message: 'Account created successfully', token: generateToken(user), user });
    } catch (error) {
        // CHANGED: if two requests race, the UNIQUE keys stop the second one - report it nicely
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'This account has already been registered.' });
        }
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// 2. Login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await userModel.findUserByEmail(email);

        if (!user) {
            await logAudit(req, 'LOGIN_FAILED', null, `unknown email: ${email}`);
            // generic message - we do not reveal that the email was not found
            return res.status(401).json({ message: 'Email ya password galat hai' });
        }

        if (user.is_locked) {
            await logAudit(req, 'LOGIN_BLOCKED', user.id, 'account locked');
            return res.status(423).json({
                message: `Bahut galat attempts. Account ${user.lock_minutes_left} minute ke liye lock hai.`,
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            const result = await userModel.registerFailedLogin(user.id, user.failed_attempts, MAX_FAILED, LOCK_MINUTES);
            await logAudit(req, 'LOGIN_FAILED', user.id, result.locked ? 'account locked' : 'wrong password');
            if (result.locked) {
                return res.status(423).json({ message: `Bahut galat attempts. Account ${LOCK_MINUTES} minute ke liye lock ho gaya.` });
            }
            return res.status(401).json({
                message: `Email ya password galat hai (${result.attemptsLeft} attempt baaki)`,
            });
        }

        if (!user.is_active) {
            await logAudit(req, 'LOGIN_BLOCKED', user.id, 'account deactivated');
            return res.status(403).json({ message: 'Aapka account band hai, admin se contact karo' });
        }

        // CHANGED (NEW): the Student / Faculty / Admin tab on the login page must match the account's role.
        // This runs only AFTER the password is correct. If the tab value is unknown, the check is skipped.
        const requestedRole = normalizeRole(req.body.role);
        if (requestedRole && ['student', 'teacher', 'admin'].includes(user.role) && requestedRole !== user.role) {
            await logAudit(req, 'LOGIN_BLOCKED', user.id, `wrong role tab: ${requestedRole}`);
            const roleName = user.role === 'teacher' ? 'faculty' : user.role;
            return res.status(403).json({
                message: `This is a ${roleName} account. Please select the ${roleName} tab to log in.`,
            });
        }

        await userModel.registerSuccessfulLogin(user.id);
        await logAudit(req, 'LOGIN_SUCCESS', user.id);

        res.status(200).json({ message: 'Login successful', token: generateToken(user), user: publicUser(user) });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// 3. Current user (verifyToken has already set req.user)
const getMe = async (req, res) => {
    res.status(200).json(req.user);
};

// 3b. CHANGED (NEW): profile data for the logged-in person.
// Returns the login account (user) plus the matching row from admins / faculty / students (profile).
// It always uses the id stored in the token's account, so a person can only ever read their OWN profile.
const getProfile = async (req, res) => {
    try {
        const user = req.user;
        let profile = null;
        if (user.role === 'admin' && user.admin_id) {
            profile = await adminModel.findAdminById(user.admin_id);
        } else if (user.role === 'teacher' && user.faculty_id) {
            profile = await facultyModel.findFacultyById(user.faculty_id);
        } else if (user.role === 'student' && user.student_id) {
            // CHANGED: a student gets their own student record here (enrollment no., phone, course ...)
            profile = await userModel.findStudentById(user.student_id);
        }
        res.status(200).json({ user, profile });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// 4. Change password (logged-in user)
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await userModel.findUserWithPasswordById(req.user.id);

        const ok = await bcrypt.compare(currentPassword, user.password);
        if (!ok) {
            await logAudit(req, 'PASSWORD_CHANGE_FAILED', user.id, 'current password galat');
            return res.status(400).json({ message: 'Current password galat hai' });
        }

        await userModel.updatePassword(user.id, await bcrypt.hash(newPassword, 10));
        await logAudit(req, 'PASSWORD_CHANGED', user.id);
        res.status(200).json({ message: 'Password badal gaya' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// 5. Logout - JWT is stateless, the frontend deletes the token; here we only write an audit record
const logout = async (req, res) => {
    await logAudit(req, 'LOGOUT', req.user.id);
    res.status(200).json({ message: 'Logout ho gaya' });
};

module.exports = { register, login, getMe, getProfile, changePassword, logout }; // CHANGED: getProfile added