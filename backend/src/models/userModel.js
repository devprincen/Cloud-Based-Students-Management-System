// models/userModel.js

const pool = require('../config/database');

// CHANGED: added faculty_id and admin_id so each login account can link to a faculty / admin profile
const SAFE_COLUMNS = 'id, name, email, role, student_id, faculty_id, admin_id, is_active, last_login_at, created_at';

// CHANGED: createUser now also saves faculty_id and admin_id (both default to null)
const createUser = async ({
    name,
    email,
    password,
    role = 'student',
    student_id = null,
    faculty_id = null,
    admin_id = null,
}) => {
    const [result] = await pool.query(
        'INSERT INTO users (name, email, password, role, student_id, faculty_id, admin_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [name, email, password, role, student_id, faculty_id, admin_id]
    );
    return result.insertId;
};

const findUserByEmail = async (email) => {
    const [rows] = await pool.query(
        `SELECT *,
            (locked_until IS NOT NULL AND locked_until > NOW()) AS is_locked,
            CEIL(TIMESTAMPDIFF(SECOND, NOW(), locked_until) / 60) AS lock_minutes_left
         FROM users WHERE email = ?`,
        [email]
    );
    return rows[0] || null;
};

const findUserById = async (id) => {
    const [rows] = await pool.query(`SELECT ${SAFE_COLUMNS} FROM users WHERE id = ?`, [id]);
    return rows[0] || null;
};

const findUserWithPasswordById = async (id) => {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0] || null;
};

// Does this student already have a login account?
const findStudentAccount = async (student_id) => {
    const [rows] = await pool.query(
        `SELECT ${SAFE_COLUMNS} FROM users WHERE student_id = ? AND role = 'student'`,
        [student_id]
    );
    return rows[0] || null;
};

// CHANGED (NEW): does this faculty member already have a login account?
const findFacultyAccount = async (faculty_id) => {
    const [rows] = await pool.query(
        `SELECT ${SAFE_COLUMNS} FROM users WHERE faculty_id = ? AND role = 'teacher'`,
        [faculty_id]
    );
    return rows[0] || null;
};

// CHANGED (NEW): does this admin already have a login account?
const findAdminAccount = async (admin_id) => {
    const [rows] = await pool.query(
        `SELECT ${SAFE_COLUMNS} FROM users WHERE admin_id = ? AND role = 'admin'`,
        [admin_id]
    );
    return rows[0] || null;
};

// Used by register: finds the student record the admin added (matched by email)
const findStudentByEmail = async (email) => {
    const [rows] = await pool.query('SELECT * FROM students WHERE email = ? LIMIT 1', [email]);
    return rows[0] || null;
};

// CHANGED (NEW): the student's own record (used by the profile endpoint, so a student can read ONLY their own row)
const findStudentById = async (id) => {
    const [rows] = await pool.query('SELECT * FROM students WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
};

// CHANGED (NEW): when a faculty/student is deactivated, their login account must stop working too.
// profileColumn is checked against a fixed list so it can never be used for SQL injection.
const setActiveByProfile = async (profileColumn, profileId, isActive) => {
    const allowedColumns = ['student_id', 'faculty_id', 'admin_id'];
    if (!allowedColumns.includes(profileColumn)) return 0;
    const [result] = await pool.query(`UPDATE users SET is_active = ? WHERE ${profileColumn} = ?`, [
        isActive ? 1 : 0,
        profileId,
    ]);
    return result.affectedRows;
};

// CHANGED (NEW): when the admin edits a faculty name, the login account name is updated too.
// profileColumn is checked against a fixed list so it can never be used for SQL injection.
const updateNameByProfile = async (profileColumn, profileId, name) => {
    const allowedColumns = ['student_id', 'faculty_id', 'admin_id'];
    if (!allowedColumns.includes(profileColumn)) return 0;
    const [result] = await pool.query(`UPDATE users SET name = ? WHERE ${profileColumn} = ?`, [name, profileId]);
    return result.affectedRows;
};

const getAllUsers = async ({ role, search } = {}) => {
    let sql = `SELECT ${SAFE_COLUMNS} FROM users WHERE 1=1`;
    const params = [];
    if (role) {
        sql += ' AND role = ?';
        params.push(role);
    }
    if (search) {
        sql += ' AND (name LIKE ? OR email LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }
    sql += ' ORDER BY id DESC';
    const [rows] = await pool.query(sql, params);
    return rows;
};

const updateUserById = async (id, fields) => {
    const allowed = ['name', 'role', 'student_id', 'is_active'];
    const sets = [];
    const params = [];
    for (const key of allowed) {
        if (fields[key] !== undefined) {
            sets.push(`${key} = ?`);
            params.push(fields[key]);
        }
    }
    if (sets.length === 0) return 0;
    params.push(id);
    const [result] = await pool.query(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, params);
    return result.affectedRows;
};

const updatePassword = async (id, hashedPassword) => {
    const [result] = await pool.query(
        'UPDATE users SET password = ?, failed_attempts = 0, locked_until = NULL WHERE id = ?',
        [hashedPassword, id]
    );
    return result.affectedRows;
};

const registerFailedLogin = async (id, currentAttempts, maxAttempts, lockMinutes) => {
    const next = currentAttempts + 1;
    if (next >= maxAttempts) {
        await pool.query(
            'UPDATE users SET failed_attempts = 0, locked_until = DATE_ADD(NOW(), INTERVAL ? MINUTE) WHERE id = ?',
            [lockMinutes, id]
        );
        return { locked: true, attemptsLeft: 0 };
    }
    await pool.query('UPDATE users SET failed_attempts = ? WHERE id = ?', [next, id]);
    return { locked: false, attemptsLeft: maxAttempts - next };
};

const registerSuccessfulLogin = async (id) => {
    await pool.query(
        'UPDATE users SET failed_attempts = 0, locked_until = NULL, last_login_at = NOW() WHERE id = ?',
        [id]
    );
};

module.exports = {
    createUser,
    findUserByEmail,
    findUserById,
    findUserWithPasswordById,
    findStudentAccount,
    findFacultyAccount, // CHANGED: new export
    findAdminAccount, // CHANGED: new export
    findStudentByEmail,
    findStudentById, // CHANGED: new export
    setActiveByProfile, // CHANGED: new export
    updateNameByProfile, // CHANGED: new export (used when the admin edits a faculty name)
    getAllUsers,
    updateUserById,
    updatePassword,
    registerFailedLogin,
    registerSuccessfulLogin,
};