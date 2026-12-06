// routes/auditRoutes.js — SIRF ADMIN
// GET /api/audit?userId=&action=&page=1&limit=50

const express = require('express');
const router = express.Router();

const { getAuditLogs } = require('../controllers/auditController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

router.get('/', verifyToken, authorize('admin'), getAuditLogs);

module.exports = router;