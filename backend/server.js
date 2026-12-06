// server.js
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

if (!process.env.JWT_SECRET) {
    console.error('The JWT_SECRET is not set in the .env file - causing the server to crash.');
    process.exit(1);
}

const studentRoutes = require('./src/routes/studentRoutes');
const authRoutes = require('./src/routes/authRoutes');
const userRoutes = require('./src/routes/userRoutes');
const auditRoutes = require('./src/routes/auditRoutes');
const attendanceRoutes = require('./src/routes/attendanceRoutes');   // ← Yauvan
const subjectRoutes = require('./src/routes/subjectRoutes');         // ← Yauvan
const resultRoutes = require('./src/routes/resultRoutes');           // ← Yauvan
const facultyRoutes = require('./src/routes/facultyRoutes');


const app = express();

app.use(helmet());

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

app.use('/api/students', studentRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/attendance', attendanceRoutes);   // ← Yauvan
app.use('/api/subjects', subjectRoutes);        // ← Yauvan
app.use('/api/results', resultRoutes);          // ← Yauvan
app.use('/api/faculty', facultyRoutes);

app.get('/', (req, res) => {
    res.send('Student Management API is running.....');
});

app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on: http://localhost:${PORT}`);
});