// controllers/userController.js


const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const studentModel = require('../models/studentModel');
const { logAudit } = require('../utils/audit');

const listUsers = async (req, res) => {
    try {
        res.status(200).json(await userModel.getAllUsers(req.query));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

const createUserByAdmin = async (req, res) => {
    try {
        const { name, email, password, role, student_id } = req.body;

        if (await userModel.findUserByEmail(email)) {
            return res.status(409).json({ message: 'Email is already exist!....' });
        }

        if (student_id) {
            const student = await studentModel.findStudentById(student_id);
            if (!student) return res.status(404).json({ message: 'This student id does not exist' });
            if (role === 'student' && (await userModel.findStudentAccount(student_id))) {
                return res.status(409).json({ message: 'This Student have a already account...' });
            }
        }

        const id = await userModel.createUser({
            name: String(name).trim(),
            email,
            password: await bcrypt.hash(password, 10),
            role,
            student_id: student_id || null,
        });

        await logAudit(req, 'USER_CREATE', req.user.id, `user ${id} (${role}) by admin`);
        res.status(201).json({ message: 'User account create successfully!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const updateUser = async (req, res) => {
    try {
        const { id } = req.param;
        const { role, is_active } = req.body;

        if (String(req.user.id) === String(id)) {
            if (role !== undefined && role !== 'admin') {
                return res.status(400).json({ message: 'You cannot remove your own admin role...' });
            }
            if (is_active === false || is_active === 0) {
                return res.status(400).json({ message: 'You cannot deactivate your account yourself...' });
            }
        }

        const target = await userModel.findUserById(id);
        if (!target) return res.status(404).json({ message: 'User does not find' });

        await userModel.updatePassword(id, await bcrypt.hash(req.body.newPassword, 10));
        await logAudit(req, 'PASSWORD_RESET_BY_ADMIN', req.user.id, `user ${id}`);
        res.status(200).json({ message: ' Password reset ho gya...' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

const resetUserPassword = async (req, res) => {
    try {
        const { id } = req.params;
        const target = await userModel.findUserById(id);
        if (!target) return res.status(404).json({ message: 'User nahi mila' });

        await userModel.updatePassword(id, await bcrypt.hash(req.body.newPassword, 10));
        await logAudit(req, 'PASSWORD_RESET_BY_ADMIN', req.user.id, `user ${id}`);
        res.status(200).json({ message: 'Password reset ho gaya' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { listUsers, createUserByAdmin, updateUser, resetUserPassword };
