// eslint-disable-next-line no-undef
const express = require('express');
const router = express.Router();
// eslint-disable-next-line no-undef
const db = require('../config/database');

// Get all students with search and filters
router.get('/', async (req, res) => {
    try {
        const { search, course, status } = req.query;
        let query = `SELECT * FROM students WHERE 1=1`;
        const params = [];

        if (search) {
            query += ` AND (full_name LIKE ? OR admission_no LIKE ? OR phone LIKE ?)`;
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        if (course && course !== 'all') {
            query += ` AND course_enrolled = ?`;
            params.push(course);
        }

        if (status && status !== 'all') {
            query += ` AND status = ?`;
            params.push(status);
        }

        query += ` ORDER BY created_at DESC`;

        const [rows] = await db.execute(query, params);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Add new student
router.post('/', async (req, res) => {
    try {
        const { full_name, email, phone, guardian_name, guardian_phone, course_enrolled } = req.body;
        
        // Generate admission number
        const [count] = await db.execute('SELECT COUNT(*) as total FROM students WHERE YEAR(created_at) = YEAR(CURDATE())');
        const admission_no = `STJ/${new Date().getFullYear()}/${String(count[0].total + 1).padStart(3, '0')}`;

        const [result] = await db.execute(
            'INSERT INTO students (admission_no, full_name, email, phone, guardian_name, guardian_phone, course_enrolled) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [admission_no, full_name, email, phone, guardian_name, guardian_phone, course_enrolled]
        );

        res.json({ 
            success: true, 
            message: 'Student added successfully',
            student: { id: result.insertId, admission_no, ...req.body, status: 'Active' }
        });
    } catch (error) {
        console.error('Error adding student:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update student
router.put('/:id', async (req, res) => {
    try {
        const { full_name, email, phone, guardian_name, guardian_phone, course_enrolled, status } = req.body;
        
        await db.execute(
            'UPDATE students SET full_name=?, email=?, phone=?, guardian_name=?, guardian_phone=?, course_enrolled=?, status=? WHERE id=?',
            [full_name, email, phone, guardian_name, guardian_phone, course_enrolled, status, req.params.id]
        );

        res.json({ success: true, message: 'Student updated successfully' });
    } catch (error) {
        console.error('Error updating student:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete student
router.delete('/:id', async (req, res) => {
    try {
        await db.execute('DELETE FROM students WHERE id=?', [req.params.id]);
        res.json({ success: true, message: 'Student deleted successfully' });
    } catch (error) {
        console.error('Error deleting student:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// eslint-disable-next-line no-undef
module.exports = router;