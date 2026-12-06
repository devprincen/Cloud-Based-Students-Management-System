// middleware/authMiddleware.js

const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const verifyToken = async (req, res, next) => {
    const  authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Login required - token is missing' });
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({ message: ' Token is invalid or expired, please try again '});
    }

    try {
        const user = await userModel.findUserById(decoded.id);
        if (!user || !user.is_active) {
            return res.status(401).json({ message: 'The account is not active; contact the admin.' });
        }
        req.user = user;
        next();
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

const authorize = (...allowedRoles) => (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Permission for this action is not granted...' });
    }
    next();
};

const authorizeStudentAccess = (...staffRoles) => (req, res, next) => {
    const { role, student_id } = req.user;
    if (staffRoles.includes(role)) return next();
    if (['student', 'parent'].includes(role) && student_id && String(student_id) === String(req.params.id)) {
        return next();
    }
    return res.status(403).json({ message: 'You can only view your own record...' });
};

module.exports = { verifyToken, authorize, authorizeStudentAccess };