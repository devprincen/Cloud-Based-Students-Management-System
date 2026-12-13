// routes/facultyRoutes.js
// Every faculty route is admin-only.
// CHANGED: added DELETE /:id

const express = require('express');
const router = express.Router();

const {
    createFaculty,
    listFaculty,
    getFaculty,
    updateFaculty,
    deleteFaculty, // CHANGED: new
} = require('../controllers/facultyController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

// Logged in AND role = admin for everything below
router.use(verifyToken, authorize('admin'));

router.get('/', listFaculty);
router.post('/', createFaculty);
router.get('/:id', getFaculty);
router.put('/:id', updateFaculty);
router.delete('/:id', deleteFaculty); // CHANGED: new route

module.exports = router;