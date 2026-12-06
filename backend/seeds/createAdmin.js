// seeds/createAdmin.js
// Creates (or resets) ONE fixed admin so you can log in right away.
// It writes to BOTH tables: admins (the profile) and users (the login account), and links them.
//
// HOW TO RUN: open a terminal in the backend folder and run:
//   node seeds/createAdmin.js
// It is safe to run again: it updates the same admin instead of creating a duplicate.
//
// CHANGED: values are fixed here on purpose (they are NOT read from .env, because your .env still
// has ADMIN_EMAIL=admin@example.com which would override them). Change them below if you need to.

require('dotenv').config(); // must stay before the database file is loaded
const bcrypt = require('bcryptjs');
// NOTE: this path assumes backend/src/config/database.js (the same file your models use as '../config/database')
const pool = require('../src/config/database');

const ADMIN = {
    name: 'Prince',
    email: 'prince0@gmail.com',
    password: 'prince12', // 8 characters, letters + numbers, so it also passes the password rule
};

const run = async () => {
    // 1) admins table: add the admin profile, or re-activate it if it already exists
    await pool.query(
        `INSERT INTO admins (name, email, status) VALUES (?, ?, 'active')
         ON DUPLICATE KEY UPDATE name = VALUES(name), status = 'active'`,
        [ADMIN.name, ADMIN.email]
    );
    const [adminRows] = await pool.query('SELECT id FROM admins WHERE email = ?', [ADMIN.email]);
    const adminId = adminRows[0].id;

    // 2) users table: create the login account (password is stored as a bcrypt hash, never as plain text)
    const hash = await bcrypt.hash(ADMIN.password, 10);
    const [userRows] = await pool.query('SELECT id FROM users WHERE email = ?', [ADMIN.email]);

    if (userRows.length > 0) {
        // Account already exists: reset it so the login works with the password above
        await pool.query(
            `UPDATE users
             SET name = ?, password = ?, role = 'admin', admin_id = ?,
                 is_active = 1, failed_attempts = 0, locked_until = NULL
             WHERE id = ?`,
            [ADMIN.name, hash, adminId, userRows[0].id]
        );
        console.log('Admin account updated:', ADMIN.email);
    } else {
        await pool.query(
            `INSERT INTO users (name, email, password, role, admin_id)
             VALUES (?, ?, ?, 'admin', ?)`,
            [ADMIN.name, ADMIN.email, hash, adminId]
        );
        console.log('Admin account created:', ADMIN.email);
    }

    console.log('Login with  email:', ADMIN.email, ' password:', ADMIN.password, ' (Admin tab)');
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