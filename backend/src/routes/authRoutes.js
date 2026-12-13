// routes/authRoutes.js

const express = require('express');
const router = express.Router();

// CHANGED: getProfile added to the import
const { register, login, getMe, getProfile, changePassword, logout } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');
const {
    validateRegister,
    validateLogin,
    validateChangePassword,
} = require('../validations/authValidation');

router.post('/register', authLimiter, validateRegister, register);
router.post('/login', authLimiter, validateLogin, login);
router.get('/me', verifyToken, getMe);
router.get('/profile', verifyToken, getProfile); // CHANGED (NEW): data for the profile page
router.post('/change-password', verifyToken, validateChangePassword, changePassword);
router.post('/logout', verifyToken, logout);

module.exports = router;