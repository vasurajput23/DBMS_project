const express = require('express');
const router = express.Router();
const { dbRun } = require('../database');

router.post('/reviews', async (req, res) => {
    try {
        const { feedbackId, bookingId, rating, comments } = req.body;
        const timestamp = new Date().toISOString();
        await dbRun('INSERT INTO FEEDBACK (Feedback_ID, Booking_ID, Rating, Comments, Submitted_Timestamp) VALUES (?, ?, ?, ?, ?)',
            [feedbackId, bookingId, rating, comments, timestamp]);
        res.status(201).json({ message: 'Review submitted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/payments', async (req, res) => {
    try {
        const { paymentId, bookingId, amount, method, date } = req.body;
        await dbRun('INSERT INTO PAYMENT (Payment_ID, Booking_ID, Amount, Payment_Method, Transaction_Date) VALUES (?, ?, ?, ?, ?)',
            [paymentId, bookingId, amount, method, date]);
        res.status(201).json({ message: 'Payment recorded' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
module.exports = router;
