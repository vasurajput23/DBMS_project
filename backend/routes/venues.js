const express = require('express');
const router = express.Router();
const { dbAll } = require('../database');

router.get('/available', async (req, res) => {
    try {
        const { date, start, end } = req.query;
        if (!date || !start || !end) {
            const venues = await dbAll('SELECT * FROM VENUE');
            return res.json(venues);
        }
        
        const query = `
            SELECT * FROM VENUE V 
            WHERE V.Venue_ID NOT IN (
                SELECT B.Venue_ID FROM BOOKING B
                WHERE B.Session_Date = ? AND 
                ((? >= B.Start_Time AND ? < B.End_Time) OR 
                 (? > B.Start_Time AND ? <= B.End_Time) OR
                 (? <= B.Start_Time AND ? >= B.End_Time))
            )
        `;
        const params = [date, start, start, end, end, start, end];
        const availableVenues = await dbAll(query, params);
        res.json(availableVenues);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
module.exports = router;
