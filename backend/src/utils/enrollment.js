// utils/enrollment.js


const pool = require('../config/db');

const SEQ_DIGITS = 4;
const PREFIX = String(process.env.ENROLLMENT_PREFIX || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

// "BCA" -> "BCA" | "B.Com" -> "BCOM" | "Data Science" -> "DS" (kai shabd ho toh unke pehle akshar) | khali -> "GEN"
const courseCode = (course) => {
    const words = String(course || '').replace(/\./g, '').trim().split(/\s+/).filter(Boolean);
    const raw = words.length > 1 ? words.map((w) => w[0]).join('') : words[0] || '';
    return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'GEN';
};

// admission_date ("2025-07-01") se saal nikalo; na ho ya galat ho toh is saal
const yearOf = (date) => {
    const m = typeof date === 'string' && date.match(/^(\d{4})-/);
    return m ? m[1] : String(new Date().getFullYear());
};

const buildPrefix = (course, admissionDate) =>
    `${PREFIX}${yearOf(admissionDate).slice(-2)}${courseCode(course)}`;

// Is course+saal ka agla number: jo sabse bada number hai usse +1.
// (Do log ek sath register karein toh same number ban sakta hai — enrollment_no UNIQUE hai, isliye
//  studentModel.createStudent duplicate aane par agla number lekar dobara try karta hai.)
const nextEnrollmentNo = async (course, admissionDate) => {
    const prefix = buildPrefix(course, admissionDate);
    const [rows] = await pool.query(
        `SELECT MAX(CAST(SUBSTRING(enrollment_no, ?) AS UNSIGNED)) AS maxSeq
     FROM students WHERE enrollment_no REGEXP ?`,
        [prefix.length + 1, `^${prefix}[0-9]{${SEQ_DIGITS},}$`]
    );
    const next = (rows[0].maxSeq || 0) + 1;
    return `${prefix}${String(next).padStart(SEQ_DIGITS, '0')}`;
};

module.exports = { courseCode, buildPrefix, nextEnrollmentNo };