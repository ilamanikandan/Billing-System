const mysql = require('mysql2');
require('dotenv').config();

// MySQL Workbench connection
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root', 
    password: process.env.DB_PASS || '',  // ← unoda password
    database: process.env.DB_NAME || 'institute_management',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

console.log('✅ MySQL Workbench Database connected');

module.exports = pool.promise();