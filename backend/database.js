const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, 'skillconnect.sqlite');
const exists = fs.existsSync(dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Error opening db:", err.message);
    } else {
        console.log("Connected to SQLite database.");
        db.serialize(() => {
            db.run("PRAGMA foreign_keys = ON;");
            
            if (!exists) {
                // Create tables
                db.run(`CREATE TABLE CATEGORY (Category_ID INTEGER PRIMARY KEY, Category_Name TEXT NOT NULL, Description TEXT)`);
                db.run(`CREATE TABLE STUDENT (Student_ID INTEGER PRIMARY KEY, Name TEXT NOT NULL, Email TEXT UNIQUE NOT NULL, Phone TEXT, Department TEXT, Year_of_Study INTEGER)`);
                db.run(`CREATE TABLE VENUE (Venue_ID INTEGER PRIMARY KEY, Building_Name TEXT NOT NULL, Room_Number TEXT NOT NULL, Capacity INTEGER)`);
                db.run(`CREATE TABLE SKILL (Skill_ID INTEGER PRIMARY KEY, Skill_Name TEXT NOT NULL, Difficulty_Level TEXT, Category_ID INTEGER, FOREIGN KEY (Category_ID) REFERENCES CATEGORY(Category_ID))`);
                db.run(`CREATE TABLE TUTOR_LISTING (Listing_ID INTEGER PRIMARY KEY, Student_ID INTEGER, Skill_ID INTEGER, Hourly_Rate REAL, Experience_Years INTEGER, FOREIGN KEY (Student_ID) REFERENCES STUDENT(Student_ID), FOREIGN KEY (Skill_ID) REFERENCES SKILL(Skill_ID))`);
                db.run(`CREATE TABLE BOOKING (Booking_ID INTEGER PRIMARY KEY, Learner_ID INTEGER, Listing_ID INTEGER, Venue_ID INTEGER, Session_Date TEXT NOT NULL, Start_Time TEXT, End_Time TEXT, Status TEXT DEFAULT 'Pending', FOREIGN KEY (Learner_ID) REFERENCES STUDENT(Student_ID), FOREIGN KEY (Listing_ID) REFERENCES TUTOR_LISTING(Listing_ID), FOREIGN KEY (Venue_ID) REFERENCES VENUE(Venue_ID))`);
                db.run(`CREATE TABLE FEEDBACK (Feedback_ID INTEGER PRIMARY KEY, Booking_ID INTEGER UNIQUE, Rating INTEGER CHECK (Rating >= 1 AND Rating <= 5), Comments TEXT, Submitted_Timestamp TEXT, FOREIGN KEY (Booking_ID) REFERENCES BOOKING(Booking_ID))`);
                db.run(`CREATE TABLE PAYMENT (Payment_ID INTEGER PRIMARY KEY, Booking_ID INTEGER UNIQUE, Amount REAL NOT NULL, Payment_Method TEXT, Transaction_Date TEXT, FOREIGN KEY (Booking_ID) REFERENCES BOOKING(Booking_ID))`);

                // Insert mock data
                const insertCategory = db.prepare(`INSERT INTO CATEGORY VALUES (?, ?, ?)`);
                insertCategory.run(1, 'Programming', 'Software engineering and coding');
                insertCategory.run(2, 'Mathematics', 'Calculus, Algebra, and Statistics');
                insertCategory.run(3, 'Languages', 'Foreign language tutoring');
                insertCategory.finalize();

                const insertStudent = db.prepare(`INSERT INTO STUDENT VALUES (?, ?, ?, ?, ?, ?)`);
                insertStudent.run(1, 'Alice Smith', 'alice@university.edu', '555-1234', 'Computer Science', 3);
                insertStudent.run(2, 'Bob Johnson', 'bob@university.edu', '555-5678', 'Mathematics', 2);
                insertStudent.run(3, 'Charlie Davis', 'charlie@university.edu', '555-9012', 'Literature', 1);
                insertStudent.run(4, 'Diana Prince', 'diana@university.edu', '555-1111', 'History', 4);
                insertStudent.finalize();

                const insertVenue = db.prepare(`INSERT INTO VENUE VALUES (?, ?, ?, ?)`);
                insertVenue.run(1, 'Science Building', '101A', 30);
                insertVenue.run(2, 'Library', 'Study Room 4', 4);
                insertVenue.run(3, 'Mathematics Hall', '202B', 50);
                insertVenue.finalize();

                const insertSkill = db.prepare(`INSERT INTO SKILL VALUES (?, ?, ?, ?)`);
                insertSkill.run(1, 'React JS', 'Intermediate', 1);
                insertSkill.run(2, 'Node JS', 'Advanced', 1);
                insertSkill.run(3, 'Calculus I', 'Beginner', 2);
                insertSkill.run(4, 'Spanish Conversation', 'Intermediate', 3);
                insertSkill.finalize();

                const insertListing = db.prepare(`INSERT INTO TUTOR_LISTING VALUES (?, ?, ?, ?, ?)`);
                insertListing.run(1, 1, 1, 20.00, 2);
                insertListing.run(2, 1, 2, 25.00, 3);
                insertListing.run(3, 2, 3, 15.00, 1);
                insertListing.run(4, 3, 4, 18.00, 2);
                insertListing.finalize();

                const insertBooking = db.prepare(`INSERT INTO BOOKING VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
                insertBooking.run(1, 2, 1, 1, '2026-04-05', '14:00', '15:00', 'Confirmed');
                insertBooking.run(2, 3, 3, 2, '2026-04-06', '10:00', '11:00', 'Confirmed');
                insertBooking.finalize();

                const insertFeedback = db.prepare(`INSERT INTO FEEDBACK VALUES (?, ?, ?, ?, ?)`);
                insertFeedback.run(1, 1, 5, 'Great React session, very clear explanations.', '2026-04-05 15:30:00');
                insertFeedback.run(2, 2, 4, 'Good math help but started a bit late.', '2026-04-06 11:15:00');
                insertFeedback.finalize();

                const insertPayment = db.prepare(`INSERT INTO PAYMENT VALUES (?, ?, ?, ?, ?)`);
                insertPayment.run(1, 1, 20.00, 'Credit Card', '2026-04-05');
                insertPayment.run(2, 2, 15.00, 'PayPal', '2026-04-06');
                insertPayment.finalize();

                console.log("Database initialized with mock data successfully.");
            }
        });
    }
});

const dbRun = (sql, params = []) => new Promise((resolve, reject) => db.run(sql, params, function (err) { if (err) reject(err); else resolve(this); }));
const dbGet = (sql, params = []) => new Promise((resolve, reject) => db.get(sql, params, (err, row) => { if (err) reject(err); else resolve(row); }));
const dbAll = (sql, params = []) => new Promise((resolve, reject) => db.all(sql, params, (err, rows) => { if (err) reject(err); else resolve(rows); }));

module.exports = { db, dbRun, dbGet, dbAll };
