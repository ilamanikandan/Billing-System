/* eslint-disable no-undef */
const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all invoices with filters
router.get('/', async (req, res) => {
    try {
        const { status, search } = req.query;
        let query = `SELECT * FROM invoices WHERE 1=1`;
        const params = [];

        if (status && status !== 'all') {
            query += ` AND status = ?`;
            params.push(status);
        }

        if (search) {
            query += ` AND (student_name LIKE ? OR invoice_no LIKE ?)`;
            params.push(`%${search}%`, `%${search}%`);
        }

        query += ` ORDER BY created_at DESC`;

        const [rows] = await db.execute(query, params);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Error fetching invoices:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create invoice
router.post('/', async (req, res) => {
    try {
        const { student_id, student_name, course_name, amount, due_date } = req.body;
        
        // Generate invoice number
        const [count] = await db.execute('SELECT COUNT(*) as total FROM invoices WHERE YEAR(created_at) = YEAR(CURDATE())');
        const invoice_no = `STJ-INV-${new Date().getFullYear()}-${String(count[0].total + 1).padStart(3, '0')}`;

        const [result] = await db.execute(
            'INSERT INTO invoices (invoice_no, student_id, student_name, course_name, amount, balance, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [invoice_no, student_id, student_name, course_name, amount, amount, due_date]
        );

        res.json({ 
            success: true, 
            message: 'Invoice created successfully',
            invoice: { id: result.insertId, invoice_no, ...req.body, balance: amount, paid_amount: 0, status: 'Pending' }
        });
    } catch (error) {
        console.error('Error creating invoice:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Record payment
router.post('/:id/payment', async (req, res) => {
    try {
        const { amount, payment_mode } = req.body;
        
        const [invoiceRows] = await db.execute('SELECT * FROM invoices WHERE id=?', [req.params.id]);
        if (invoiceRows.length === 0) {
            return res.status(404).json({ success: false, error: 'Invoice not found' });
        }

        const invoice = invoiceRows[0];
        const newPaidAmount = parseFloat(invoice.paid_amount) + parseFloat(amount);
        const newBalance = parseFloat(invoice.amount) - newPaidAmount;
        const newStatus = newBalance <= 0 ? 'Paid' : newPaidAmount > 0 ? 'Partial' : 'Pending';

        await db.execute(
            'UPDATE invoices SET paid_amount=?, balance=?, status=?, payment_mode=?, payment_date=NOW() WHERE id=?',
            [newPaidAmount, newBalance, newStatus, payment_mode, req.params.id]
        );

        res.json({ 
            success: true, 
            message: 'Payment recorded successfully',
            payment: { amount, payment_mode, newStatus, newBalance }
        });
    } catch (error) {
        console.error('Error recording payment:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;