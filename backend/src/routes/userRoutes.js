// routes/userRoutes.js — SIRF ADMIN

const express = require('express');
const router = express.Router();

const { listUsers, createUserByAdmin, updateUser, resetUserPassword } = require('../controllers/userController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

const {
    validateAdminCreateUser,
    validateAdminUpdateUser,
    validateAdminResetPassword,
} = require('../validations/authValidation');

router.use(verifyToken, authorize('admin')); // is file ke saare routes pe: login + admin role

router.get('/', listUsers);
router.post('/', validateAdminCreateUser, createUserByAdmin);
router.patch('/:id', validateAdminUpdateUser, updateUser);
router.patch('/:id/password', validateAdminResetPassword, resetUserPassword);

module.exports = router;