const express = require('express');
const router = express.Router();
const { dbGet, dbRun } = require('../database');

router.get('/:id', async (req, res) => {
    try {
        const student = await dbGet('SELECT * FROM STUDENT WHERE Student_ID = ?', [req.params.id]);
        if (!student) return res.status(404).json({ error: 'User not found' });
        res.json(student);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/register', async (req, res) => {
    try {
        const { id, name, email, phone, department, year } = req.body;
        await dbRun('INSERT INTO STUDENT (Student_ID, Name, Email, Phone, Department, Year_of_Study) VALUES (?, ?, ?, ?, ?, ?)', 
            [id, name, email, phone, department, year]);
        res.status(201).json({ message: 'User registered' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
module.exports = router;
