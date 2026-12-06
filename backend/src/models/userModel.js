// models/userModel.js

const pool = require('../config/database');

// CHANGED (BUG 1): was named SAFE_COLUMN (missing the S) but every query below uses SAFE_COLUMNS.
// That caused a ReferenceError, so findUserById (used by verifyToken) crashed on every protected route.
const SAFE_COLUMNS = 'id, name, email, role, student_id, faculty_id, admin_id, is_active, last_login_at, created_at';

const createUser = async ({ name, email, password, role = 'student', student_id = null, faculty_id = null, admin_id = null, }) => {
    const [result] = await pool.query(
        'INSERT INTO users (name, email, password, role, student_id, faculty_id, admin_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [name, email, password, role, student_id, faculty_id, admin_id]
    );
    return result.insertId;
};

const findUserByEmail = async (email) => {
    const [rows] = await pool.query(
        // CHANGED (BUG 2): "NOW ()" had a space before the bracket, now both are "NOW()"
        // (a space after a function name can cause a SQL syntax error in MySQL)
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
    // CHANGED (BUG 3): was "SELECT FROM users" (the * was missing), so change password failed with a SQL error
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0] || null;
};

const findStudentAccount = async (student_id) => {
    const [rows] = await pool.query(
        `SELECT ${SAFE_COLUMNS} FROM users WHERE student_id = ? AND role = 'student'`,
        [student_id]
    );
    return rows[0] || null;
};

const findFacultyAccount = async (faculty_id) => {
    const [rows] = await pool.query(
        `SELECT ${SAFE_COLUMNS} FROM users WHERE faculty_id = ? AND role = 'teacher'`,
        [faculty_id]
    );
    return rows[0] || null;
}

const findAdminAccount = async (admin_id) => {
    const [rows] = await pool.query(
        `SELECT ${SAFE_COLUMNS} FROM users WHERE admin_id = ? AND role = 'admin'`,
        [admin_id]
    );
    return rows[0] || null;
};

const findStudentByEmail = async (email) => {
    const [rows] = await pool.query('SELECT * FROM students WHERE email = ? LIMIT 1', [email]);
    return rows[0] || null;
};

const setActiveByProfile = async (profileColumn, profileId, isActive) => {
    const allowedColumns = ['student_id', 'faculty_id', 'admin_id'];
    if (!allowedColumns.includes(profileColumn)) return 0;
    const [result] = await pool.query(`UPDATE users SET is_active = ? WHERE ${profileColumn} = ?`, [
        isActive ? 1 : 0,
        profileId,
    ]);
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
        // CHANGED (BUG 4): first value started with "&" instead of "%", so name search never matched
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
    findFacultyAccount,
    findAdminAccount,
    findStudentByEmail,
    setActiveByProfile,
    getAllUsers,
    updateUserById,
    updatePassword,
    registerFailedLogin,
    registerSuccessfulLogin,
};