// models/adminModel.js
// NEW FILE: queries for the admins table.
// An admin can only register if their email is already present here (added by SQL / an existing admin).

const pool = require('../config/database');

const findAdminByEmail = async (email) => {
    const [rows] = await pool.query('SELECT * FROM admins WHERE email = ? LIMIT 1', [email]);
    return rows[0] || null;
};

module.exports = { findAdminByEmail };