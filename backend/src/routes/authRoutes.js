// routes/authRoutes.js

const express = require('express');
const router = express.Router();

const { register, login, getMe, changePassword, logout } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');
const {
    validateRegister,
    validateLogin,
    validateChangePassword,
} = require('../validations/authValidation');

router.post('/register', authLimiter, validateRegister, register); //CHANGED: limiter + validation add
router.post('/login', authLimiter, validateLogin, login);          // CHANGED: limiter + validation add
router.get('/me', verifyToken, getMe);
router.post('/change-password', verifyToken, validateChangePassword, changePassword); // NEW
router.post('/logout', verifyToken, logout);                                           // NEW

module.exports = router;