const express = require('express');
const router = express.Router();
const { dbAll } = require('../database');

router.get('/categories', async (req, res) => {
    try {
        const categories = await dbAll('SELECT * FROM CATEGORY');
        res.json(categories);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/skills', async (req, res) => {
    try {
        const skills = await dbAll(`
            SELECT S.*, C.Category_Name 
            FROM SKILL S 
            JOIN CATEGORY C ON S.Category_ID = C.Category_ID
        `);
        res.json(skills);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/tutors', async (req, res) => {
    try {
        const tutors = await dbAll(`
            SELECT T.*, S.Name AS Tutor_Name, SK.Skill_Name 
            FROM TUTOR_LISTING T 
            JOIN STUDENT S ON T.Student_ID = S.Student_ID 
            JOIN SKILL SK ON T.Skill_ID = SK.Skill_ID
        `);
        res.json(tutors);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
module.exports = router;
