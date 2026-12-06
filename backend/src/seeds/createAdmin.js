// seeds/createAdmin.js

require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../config/database');

(async () => {
    try {
        const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;
        const name = process.env.ADMIN_NAME || 'Admin';

        if (!email || !password) {
            console.error('In the .env set ADMIN_EMAIL and ADMIN_PASSWORD...');
            process.exit(1);
        }

        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            console.log('Admin is already exist...', email);
            process.exit(0);
        }

        const hash = await bcrypt.hash(password, 10);
        await pool.query(
            "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')", [name, email, hash]
        );
        console.log('Create admin successfully:', email, '- now when the login time change the password than login..');
        process.exit(0);
    } catch (error) {
        console.error('Admin banaane me error:', error.message);
        process.exit(1);
    }
})();