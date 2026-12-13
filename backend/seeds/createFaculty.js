// seeds/createFaculty.js
// Creates (or resets) 4 FIXED faculty so you can log in with them right away.
// For each person it writes to BOTH tables: faculty (profile + auto Employee ID) and users (login account).
//
// HOW TO RUN: open a terminal in the backend folder and run:
//   node seeds/createFaculty.js
// It is safe to run again: it updates the same people instead of creating duplicates.
// Run migration_faculty_id_sequences.sql first (it adds the employee_id column).
//
// NOTE: the passwords are written in this file, so do NOT push it to Git, and change them before the final demo.

require('dotenv').config(); // must stay before the database file is loaded
const bcrypt = require('bcryptjs');
// NOTE: these paths assume backend/src/config/database.js and backend/src/utils/idGenerator.js
const pool = require('../src/config/database');
const { generateEmployeeId } = require('../src/utils/idGenerator');

// Names are written with capital letters (Prince Nath instead of prince nath)
const FACULTY = [
    { name: 'Prince Nath', email: 'prince05@gmail.com', password: 'prince55' },
    { name: 'Prince', email: 'prince06@gmail.com', password: 'prince66' },
    { name: 'Prince N', email: 'prince07@gmail.com', password: 'prince77' },
    { name: 'Prince Goswami', email: 'prince08@gmail.com', password: 'prince88' },
];

const seedOne = async (person) => {
    // 1) faculty table: create the profile, or keep the existing one and re-activate it
    const [found] = await pool.query('SELECT id, employee_id FROM faculty WHERE email = ?', [person.email]);
    let facultyId;
    let employeeId;

    if (found.length === 0) {
        employeeId = await generateEmployeeId();
        const [result] = await pool.query(
            "INSERT INTO faculty (employee_id, name, email, status) VALUES (?, ?, ?, 'active')",
            [employeeId, person.name, person.email]
        );
        facultyId = result.insertId;
    } else {
        facultyId = found[0].id;
        employeeId = found[0].employee_id || (await generateEmployeeId());
        await pool.query("UPDATE faculty SET name = ?, employee_id = ?, status = 'active' WHERE id = ?", [
            person.name,
            employeeId,
            facultyId,
        ]);
    }

    // 2) users table: the login account (password stored as a bcrypt hash, never as plain text)
    const hash = await bcrypt.hash(person.password, 10);
    const [userRows] = await pool.query('SELECT id FROM users WHERE email = ?', [person.email]);

    if (userRows.length > 0) {
        await pool.query(
            `UPDATE users
            SET name = ?, password = ?, role = 'teacher', faculty_id = ?,
                is_active = 1, failed_attempts = 0, locked_until = NULL
            WHERE id = ?`,
            [person.name, hash, facultyId, userRows[0].id]
        );
    } else {
        await pool.query(
            `INSERT INTO users (name, email, password, role, faculty_id) VALUES (?, ?, ?, 'teacher', ?)`,
            [person.name, person.email, hash, facultyId]
        );
    }

    console.log(`OK  ${employeeId}  ${person.name}  <${person.email}>`);
};

const run = async () => {
    // one by one (not in parallel) so the Employee IDs come out in order
    for (const person of FACULTY) {
        await seedOne(person);
    }
    console.log('Done. Log in from the Faculty tab with the email and password written in this file.');
};

run()
    .catch((err) => {
        console.error('Seed failed:', err.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        try {
            await pool.end();
        } catch (e) {
            // pool could not be closed, nothing to do
        }
    });