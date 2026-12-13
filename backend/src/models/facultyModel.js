// models/facultyModel.js
// All database queries for the faculty table.
// CHANGED: employee_id support, search by employee id, and a delete that also removes the login account.

const pool = require('../config/database');

// CHANGED: employee_id is now saved when a faculty member is created
const createFaculty = async ({ employee_id, name, email, phone = null, department = null, designation = null }) => {
    const [result] = await pool.query(
        'INSERT INTO faculty (employee_id, name, email, phone, department, designation) VALUES (?, ?, ?, ?, ?, ?)',
        [employee_id, name, email, phone, department, designation]
    );
    return result.insertId;
};

const findFacultyByEmail = async (email) => {
    const [rows] = await pool.query('SELECT * FROM faculty WHERE email = ? LIMIT 1', [email]);
    return rows[0] || null;
};

const findFacultyById = async (id) => {
    const [rows] = await pool.query('SELECT * FROM faculty WHERE id = ?', [id]);
    return rows[0] || null;
};

// has_account = 1 when this faculty has already registered (so the admin can see who is pending)
const getAllFaculty = async ({ search, status } = {}) => {
    let sql = `SELECT f.*, (u.id IS NOT NULL) AS has_account
               FROM faculty f LEFT JOIN users u ON u.faculty_id = f.id
               WHERE 1=1`;
    const params = [];
    if (status) {
        sql += ' AND f.status = ?';
        params.push(status);
    }
    if (search) {
        // CHANGED: the admin can now search by Employee ID too
        sql += ' AND (f.name LIKE ? OR f.email LIKE ? OR f.department LIKE ? OR f.employee_id LIKE ?)';
        params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }
    sql += ' ORDER BY f.id DESC';
    const [rows] = await pool.query(sql, params);
    return rows;
};

const updateFacultyById = async (id, fields) => {
    const allowed = ['name', 'phone', 'department', 'designation', 'status'];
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
    const [result] = await pool.query(`UPDATE faculty SET ${sets.join(', ')} WHERE id = ?`, params);
    return result.affectedRows;
};

// CHANGED (NEW): deletes the faculty AND their login account together.
// The account is deleted first, so no login is left behind that could still be used.
// Both deletes run in one transaction: either both happen or none.
const deleteFacultyWithAccount = async (id) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        await conn.query('DELETE FROM users WHERE faculty_id = ?', [id]);
        const [result] = await conn.query('DELETE FROM faculty WHERE id = ?', [id]);
        await conn.commit();
        return result.affectedRows;
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
};

module.exports = {
    createFaculty,
    findFacultyByEmail,
    findFacultyById,
    getAllFaculty,
    updateFacultyById,
    deleteFacultyWithAccount,
};