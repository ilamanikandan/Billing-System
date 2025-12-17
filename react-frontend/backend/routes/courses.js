/* eslint-disable no-undef */
const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all courses
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM courses WHERE is_active = true ORDER BY name');
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Error fetching courses:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;