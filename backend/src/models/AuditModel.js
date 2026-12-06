// models/auditModel.js
// audit_logs table: kisne kab kya kiya — sirf INSERT aur READ (kabhi edit/delete nahi)

const pool = require('../config/database');

const createLog = async ({ userId = null, action, details = null, ip = null, userAgent = null }) => {
    await pool.query(
        'INSERT INTO audit_logs (user_id, action, details, ip_address, user_agent) VALUES (?, ?, ?, ?, ?)',
        [userId, action, details, ip, userAgent]
    );
};

const getLogs = async ({ userId, action, limit = 50, offset = 0 }) => {
    let sql = `SELECT l.*, u.name AS user_name, u.email AS user_email
            FROM audit_logs l
            LEFT JOIN users u ON l.user_id = u.id
            WHERE 1=1`;
    const params = [];
    if (userId) {
        sql += ' AND l.user_id = ?';
        params.push(userId);
    }
    if (action) {
        sql += ' AND l.action = ?';
        params.push(action);
    }
    sql += ' ORDER BY l.id DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);
    const [rows] = await pool.query(sql, params);
    return rows;
};

module.exports = { createLog, getLogs };