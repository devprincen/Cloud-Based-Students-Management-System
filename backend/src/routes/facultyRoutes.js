// routes/facultyRoutes.js
// NEW FILE: every faculty route is admin-only.

const express = require('express');
const router = express.Router();

const { createFaculty, listFaculty, getFaculty, updateFaculty } = require('../controllers/facultyController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

// Logged in AND role = admin for everything below
router.use(verifyToken, authorize('admin'));

router.get('/', listFaculty);
router.post('/', createFaculty);
router.get('/:id', getFaculty);
router.put('/:id', updateFaculty);

module.exports = router;