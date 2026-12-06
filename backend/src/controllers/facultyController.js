// controllers/facultyController.js
// NEW FILE: admin-only faculty management (Add Faculty, list, edit, activate / deactivate).
// The faculty member then registers ONCE on the Register page using the same email.

const facultyModel = require('../models/facultyModel');
const userModel = require('../models/userModel');
const { logAudit } = require('../utils/audit');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-\s]{7,20}$/;

const fail = (res, errors) => res.status(400).json({ message: 'Validation failed', errors });

// Turns '' / undefined into null and trims text
const clean = (value) => {
    if (value === undefined || value === null) return null;
    const text = String(value).trim();
    return text === '' ? null : text;
};

// Checks the fields. For update (isCreate = false) only the fields that were sent are checked.
const findProblems = (body, isCreate) => {
    const errors = [];
    const { name, email, phone, status } = body;
    if (isCreate || name !== undefined) {
        if (!name || String(name).trim().length < 2) errors.push('Name must be at least 2 characters long');
    }
    if (isCreate) {
        if (!email || !EMAIL_RE.test(String(email).trim())) errors.push('Email format is not valid');
    }
    if (phone !== undefined && clean(phone) !== null && !PHONE_RE.test(String(phone).trim())) {
        errors.push('Phone number is not valid');
    }
    if (status !== undefined && !['active', 'inactive'].includes(status)) {
        errors.push('Status must be active or inactive');
    }
    return errors;
};

// POST /api/faculty - Add Faculty
const createFaculty = async (req, res) => {
    try {
        const errors = findProblems(req.body, true);
        if (errors.length) return fail(res, errors);

        const email = String(req.body.email).trim().toLowerCase();
        if (await facultyModel.findFacultyByEmail(email)) {
            return res.status(409).json({ message: 'A faculty member with this email already exists.' });
        }

        const id = await facultyModel.createFaculty({
            name: String(req.body.name).trim(),
            email,
            phone: clean(req.body.phone),
            department: clean(req.body.department),
            designation: clean(req.body.designation),
        });

        await logAudit(req, 'FACULTY_ADDED', req.user.id, `faculty ${email}`);
        res.status(201).json({ message: 'Faculty added. They can now register using this email.', id });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'A faculty member with this email already exists.' });
        }
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// GET /api/faculty?search=&status=
const listFaculty = async (req, res) => {
    try {
        const rows = await facultyModel.getAllFaculty({
            search: clean(req.query.search) || undefined,
            status: ['active', 'inactive'].includes(req.query.status) ? req.query.status : undefined,
        });
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// GET /api/faculty/:id
const getFaculty = async (req, res) => {
    try {
        const row = await facultyModel.findFacultyById(req.params.id);
        if (!row) return res.status(404).json({ message: 'Faculty not found' });
        res.status(200).json(row);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// PUT /api/faculty/:id - edit details and/or activate / deactivate
const updateFaculty = async (req, res) => {
    try {
        const errors = findProblems(req.body, false);
        if (errors.length) return fail(res, errors);

        const existing = await facultyModel.findFacultyById(req.params.id);
        if (!existing) return res.status(404).json({ message: 'Faculty not found' });

        const fields = {};
        if (req.body.name !== undefined) fields.name = String(req.body.name).trim();
        if (req.body.phone !== undefined) fields.phone = clean(req.body.phone);
        if (req.body.department !== undefined) fields.department = clean(req.body.department);
        if (req.body.designation !== undefined) fields.designation = clean(req.body.designation);
        if (req.body.status !== undefined) fields.status = req.body.status;

        if (Object.keys(fields).length === 0) {
            return res.status(400).json({ message: 'Nothing to update' });
        }

        await facultyModel.updateFacultyById(existing.id, fields);

        // A deactivated faculty must not be able to log in (and an activated one can again)
        if (fields.status !== undefined) {
            await userModel.setActiveByProfile('faculty_id', existing.id, fields.status === 'active');
        }

        await logAudit(req, 'FACULTY_UPDATED', req.user.id, `faculty ${existing.email}`);
        res.status(200).json({ message: 'Faculty updated' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { createFaculty, listFaculty, getFaculty, updateFaculty };