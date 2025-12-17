const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend/public')));

// Test Route
app.get('/api/test', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Institute Billing System API is working! 🎉',
        timestamp: new Date().toISOString()
    });
});

// Health Check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK ✅', 
        service: 'Institute Billing System',
        version: '1.0.0',
        database: 'MySQL',
        port: PORT
    });
});

// Serve Frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/public/index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Institute Billing System running on: http://localhost:${PORT}`);
    console.log(`📊 Dashboard: http://localhost:${PORT}`);
    console.log(`🔧 API Health: http://localhost:${PORT}/api/health`);
    console.log(`⚡ Test API: http://localhost:${PORT}/api/test`);
});