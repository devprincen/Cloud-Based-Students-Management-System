// models/facultyModel.js
// NEW FILE: all database queries for the faculty table.

const pool = require('../config/database');

const createFaculty = async ({ name, email, phone = null, department = null, designation = null }) => {
    const [result] = await pool.query(
        'INSERT INTO faculty (name, email, phone, department, designation) VALUES (?, ?, ?, ?, ?)',
        [name, email, phone, department, designation]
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
        sql += ' AND (f.name LIKE ? OR f.email LIKE ? OR f.department LIKE ?)';
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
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

module.exports = {
    createFaculty,
    findFacultyByEmail,
    findFacultyById,
    getAllFaculty,
    updateFacultyById,
};