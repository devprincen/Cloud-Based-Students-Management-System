// controllers/auditController.js
// GET /api/audit?userId=&action=&page=1&limit=50  (admin only)

const auditModel = require('../models/AuditModel');

const getAuditLogs = async (req, res) => {
    try{
        const limit = Math.min(Number(req.query.limit) || 50, 200);
        const page = Math.max(Number(req.query.page) || 1, 1);
        const logs = await auditModel.getLogs({
            userId: req.query.userId,
            action: req.query.action,
            limit,
            offset: (page - 1) * limit,
        });
        res.status(200).json({ page, limit, logs });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { getAuditLogs };