// routes/studentRoutes.js
// This file only handles "mapping": which controller function should
// run when a particular URL + method is received.

const express = require('express');
const router = express.Router();

const {
    addStudent,
    getAllStudents,
    getStudentById,
    updateStudent,
    deactivateStudent,
    getMyProfile,

} = require('../controllers/studentController');

const validateStudent = require('../middleware/validateStudent');
// Import authorize and authorizeStudentAccess along with verifyToken.
const { verifyToken, authorize, authorizeStudentAccess } = require('../middleware/authMiddleware');

// NEW: GET /api/students/my-profile — Students and parents can only view their own linked record.
// This route must be placed BEFORE '/:id', otherwise "my-profile" may be treated as an ID.
router.get('/my-profile', verifyToken, authorize('student', 'parent'), getMyProfile);

// POST /api/students — Only admins can register new students.
router.post('/', verifyToken, authorize('admin'), validateStudent, addStudent);

//GET  /api/students - Only admins and teachers can view the student list.
router.get('/', verifyToken, authorize('admin', 'teacher'), getAllStudents);

//GET  /api/students/:id — Admins and teachers can access any student; students and parents can only access their own linked record.
router.get('/:id', verifyToken, authorizeStudentAccess('admin', 'teacher'), getStudentById);

//PUT  /api/students/:id - Only admins can update student details.
router.put('/:id', verifyToken, authorize('admin'), validateStudent, updateStudent);

//PATCH  /api/students/:id/status - Only admins can deactivate students.
router.patch('/:id/status', verifyToken, authorize('admin'), deactivateStudent);

module.exports = router;