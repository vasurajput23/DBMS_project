const express = require('express');
const router = express.Router();
const { dbAll, dbRun } = require('../database');

router.get('/user/:id', async (req, res) => {
    try {
        const studentId = req.params.id;
        
        const learnerBookings = await dbAll(`
            SELECT B.*, V.Building_Name, V.Room_Number, SK.Skill_Name, S.Name as Tutor_Name
            FROM BOOKING B
            JOIN VENUE V ON B.Venue_ID = V.Venue_ID
            JOIN TUTOR_LISTING T ON B.Listing_ID = T.Listing_ID
            JOIN SKILL SK ON T.Skill_ID = SK.Skill_ID
            JOIN STUDENT S ON T.Student_ID = S.Student_ID
            WHERE B.Learner_ID = ?
        `, [studentId]);

        const tutorBookings = await dbAll(`
            SELECT B.*, V.Building_Name, V.Room_Number, SK.Skill_Name, S.Name as Learner_Name
            FROM BOOKING B
            JOIN VENUE V ON B.Venue_ID = V.Venue_ID
            JOIN TUTOR_LISTING T ON B.Listing_ID = T.Listing_ID
            JOIN SKILL SK ON T.Skill_ID = SK.Skill_ID
            JOIN STUDENT S ON B.Learner_ID = S.Student_ID
            WHERE T.Student_ID = ?
        `, [studentId]);

        res.json({ asLearner: learnerBookings, asTutor: tutorBookings });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const {
            learnerId: Learner_ID,
            listingId: Listing_ID,
            venueId: Venue_ID,
            sessionDate: Session_Date,
            startTime: Start_Time,
            endTime: End_Time
        } = req.body;
        console.log("Extracted:", {Learner_ID, Listing_ID, Venue_ID, Session_Date, Start_Time, End_Time});

        if (!Learner_ID || !Listing_ID || !Venue_ID || !Session_Date) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const maxIdResult = await dbAll('SELECT MAX(Booking_ID) as maxId FROM BOOKING');
        const maxId = maxIdResult[0].maxId;
        const Booking_ID = maxId ? maxId + 1 : 1000;

        await dbRun(`INSERT INTO BOOKING (Booking_ID, Learner_ID, Listing_ID, Venue_ID, Session_Date, Start_Time, End_Time, Status) 
        VALUES (?, ?, ?, ?, ?, ?, ?, 'Confirmed')`, 
        [Booking_ID, Learner_ID, Listing_ID, Venue_ID, Session_Date, Start_Time, End_Time]);
        res.status(201).json({ message: 'Booking created successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
module.exports = router;
