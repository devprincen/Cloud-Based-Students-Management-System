// seeds/checkLogin.js
// DIAGNOSTIC SCRIPT: tells you exactly WHY a login returns 401. It changes nothing in the database.
//
// HOW TO RUN (in a terminal opened in the backend folder):
//   node seeds/checkLogin.js
//        -> prints the database name and every login account (so you can see who really exists)
//   node seeds/checkLogin.js prince05@gmail.com prince5
//        -> also checks that email and password and prints the reason a login would fail
//
// Delete this file when the project is finished (it is only a helper).

require('dotenv').config(); // must stay before the database file is loaded
const bcrypt = require('bcryptjs');
// NOTE: this path assumes backend/src/config/database.js (the same file your models use as '../config/database')
const pool = require('../src/config/database');

const [, , emailArg, passwordArg] = process.argv;

const run = async () => {
    // 1) Which database is the backend really using?
    const [[db]] = await pool.query('SELECT DATABASE() AS name');
    console.log(`\nDatabase in use: ${db.name}\n`);

    // 2) Every login account (passwords are never printed)
    const [users] = await pool.query(
        'SELECT id, email, role, is_active, failed_attempts, locked_until, student_id, faculty_id, admin_id FROM users ORDER BY id'
    );
    console.log(`Login accounts in the users table: ${users.length}`);
    console.table(users);

    // 3) Tables / columns the new code needs
    const [tables] = await pool.query('SHOW TABLES');
    const tableNames = tables.map((row) => Object.values(row)[0]);
    ['users', 'students', 'faculty', 'admins', 'id_sequences', 'audit_logs'].forEach((name) => {
        console.log(`${tableNames.includes(name) ? 'OK     ' : 'MISSING'}  table ${name}`);
    });

    if (!emailArg) {
        console.log('\nTip: add an email and a password to test one login, for example:');
        console.log('  node seeds/checkLogin.js prince05@gmail.com prince5');
        return;
    }

    // 4) Test one login the same way the backend does
    const email = String(emailArg).trim().toLowerCase();
    console.log(`\nChecking login for: ${email}`);

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
        console.log('RESULT: this email is NOT in the users table.');
        console.log('        The backend answers "Email ya password galat hai" (without attempts left).');
        console.log('        Fix: run the seed for this person (node seeds/createFaculty.js or node seeds/createAdmin.js),');
        console.log('        or make sure the email is spelled exactly like in the table above.');
        return;
    }

    const user = rows[0];
    console.log(`Found: id ${user.id}, role "${user.role}", active ${user.is_active}`);

    if (!user.is_active) console.log('PROBLEM: the account is deactivated (is_active = 0).');
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
        console.log(`PROBLEM: the account is locked until ${user.locked_until} (too many wrong passwords).`);
    }

    if (!passwordArg) {
        console.log('No password given, so the password was not checked.');
    } else {
        const ok = await bcrypt.compare(passwordArg, user.password);
        console.log(
            ok
                ? 'Password: CORRECT.'
                : 'Password: WRONG. The backend answers "Email ya password galat hai (N attempt baaki)". Run the seed again to reset it.'
        );
    }

    const tab = user.role === 'teacher' ? 'Faculty' : user.role === 'admin' ? 'Admin' : 'Student';
    console.log(`Login tab to use: ${tab} (the account role is "${user.role}").`);
};

run()
    .catch((err) => {
        console.error('Check failed:', err.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        try {
            await pool.end();
        } catch (e) {
            // pool could not be closed, nothing to do
        }
    });