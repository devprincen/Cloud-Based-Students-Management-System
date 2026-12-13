// models/adminModel.js
// Queries for the admins table.
// An admin can only register if their email is already present here (added by SQL / the seed script).

const pool = require('../config/database');

const findAdminByEmail = async (email) => {
    const [rows] = await pool.query('SELECT * FROM admins WHERE email = ? LIMIT 1', [email]);
    return rows[0] || null;
};

// CHANGED (NEW): used by the admin profile page
const findAdminById = async (id) => {
    const [rows] = await pool.query('SELECT * FROM admins WHERE id = ?', [id]);
    return rows[0] || null;
};

module.exports = { findAdminByEmail, findAdminById };