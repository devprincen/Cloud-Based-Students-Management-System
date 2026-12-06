// utils/audit.js
// Controllers me ek line se audit log likhne ka helper:
//   await logAudit(req, 'LOGIN_SUCCESS', user.id, 'login ho gaya');

const auditModel = require('../models/AuditModel');

const logAudit = async (req, action, userId = null, details = null) => {
    try {
        await auditModel.createLog({
            userId,
            action,
            details: details ? String(details).slice(0, 255) : null,
            ip: req.ip,
            userAgent: (req.headers['user-agent'] || '').slice(0, 255),
        });
    } catch (error) {
        console.error('Audit log likhne me error:', error.message);
    }
};

module.exports = { logAudit };