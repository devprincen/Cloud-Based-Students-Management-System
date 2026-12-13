// utils/idGenerator.js  (goes in backend/src/utils/)
// NEW FILE: builds the auto-generated numbers.
//   Faculty Employee ID  : FAC + year + 4 digits          -> FAC20260001
//   Student Enrollment No: admission year + course + 4 digits -> 2026BCA0001

const pool = require('../config/database');

const pad = (n, length = 4) => String(n).padStart(length, '0');

// Returns the next number (1, 2, 3...) for a counter key, safely
const nextNumber = async (seqKey) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        // create the counter row the first time (does nothing if it already exists)
        await conn.query('INSERT IGNORE INTO id_sequences (seq_key, last_number) VALUES (?, 0)', [seqKey]);
        // lock the row so nobody else can read it until we commit
        const [rows] = await conn.query('SELECT last_number FROM id_sequences WHERE seq_key = ? FOR UPDATE', [seqKey]);
        const next = rows[0].last_number + 1;
        await conn.query('UPDATE id_sequences SET last_number = ? WHERE seq_key = ?', [next, seqKey]);
        await conn.commit();
        return next;
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
};

// FAC20260001
const generateEmployeeId = async (year = new Date().getFullYear()) => {
    const number = await nextNumber(`FAC-${year}`);
    return `FAC${year}${pad(number)}`;
};

// "BCA" -> "BCA", "B.Com" -> "BCOM", "B.Sc" -> "BSC" (only letters and digits are kept)
const courseCode = (courseName) => {
    const code = String(courseName || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    return code || 'GEN';
};

// 2026BCA0001. It also checks the students table, so a number typed by hand in the past can never be repeated.
const generateEnrollmentNo = async (courseName, year) => {
    const y = Number(year) || new Date().getFullYear();
    const code = courseCode(courseName);

    for (let attempt = 0; attempt < 50; attempt++) {
        const number = await nextNumber(`STU-${y}-${code}`);
        const enrollmentNo = `${y}${code}${pad(number)}`;
        const [taken] = await pool.query('SELECT 1 FROM students WHERE enrollment_no = ? LIMIT 1', [enrollmentNo]);
        if (taken.length === 0) return enrollmentNo;
    }
    throw new Error('Could not generate a free enrollment number');
};

module.exports = { generateEmployeeId, generateEnrollmentNo };