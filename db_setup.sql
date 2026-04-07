CREATE DATABASE IF NOT EXISTS skillconnect;
USE skillconnect;

DROP TABLE IF EXISTS PAYMENT;
DROP TABLE IF EXISTS FEEDBACK;
DROP TABLE IF EXISTS BOOKING;
DROP TABLE IF EXISTS TUTOR_LISTING;
DROP TABLE IF EXISTS SKILL;
DROP TABLE IF EXISTS VENUE;
DROP TABLE IF EXISTS STUDENT;
DROP TABLE IF EXISTS CATEGORY;

CREATE TABLE CATEGORY (Category_ID INT PRIMARY KEY, Category_Name VARCHAR(50) NOT NULL, Description VARCHAR(255));
CREATE TABLE STUDENT (Student_ID INT PRIMARY KEY, Name VARCHAR(100) NOT NULL, Email VARCHAR(100) UNIQUE NOT NULL, Phone VARCHAR(15), Department VARCHAR(50), Year_of_Study INT);
CREATE TABLE VENUE (Venue_ID INT PRIMARY KEY, Building_Name VARCHAR(100) NOT NULL, Room_Number VARCHAR(20) NOT NULL, Capacity INT);
CREATE TABLE SKILL (Skill_ID INT PRIMARY KEY, Skill_Name VARCHAR(50) NOT NULL, Difficulty_Level VARCHAR(20), Category_ID INT, FOREIGN KEY (Category_ID) REFERENCES CATEGORY (Category_ID));
CREATE TABLE TUTOR_LISTING (Listing_ID INT PRIMARY KEY, Student_ID INT, Skill_ID INT, Hourly_Rate DECIMAL(10, 2), Experience_Years INT, FOREIGN KEY (Student_ID) REFERENCES STUDENT(Student_ID), FOREIGN KEY (Skill_ID) REFERENCES SKILL(Skill_ID));
CREATE TABLE BOOKING (Booking_ID INT PRIMARY KEY, Learner_ID INT, Listing_ID INT, Venue_ID INT, Session_Date DATE NOT NULL, Start_Time VARCHAR(20), End_Time VARCHAR(20), Status VARCHAR(20) DEFAULT 'Pending', FOREIGN KEY (Learner_ID) REFERENCES STUDENT (Student_ID), FOREIGN KEY (Listing_ID) REFERENCES TUTOR_LISTING (Listing_ID), FOREIGN KEY (Venue_ID) REFERENCES VENUE(Venue_ID));
CREATE TABLE FEEDBACK (Feedback_ID INT PRIMARY KEY, Booking_ID INT UNIQUE, Rating INT CHECK (Rating >= 1 AND Rating <= 5), Comments VARCHAR(255), Submitted_Timestamp TIMESTAMP, FOREIGN KEY (Booking_ID) REFERENCES BOOKING (Booking_ID));
CREATE TABLE PAYMENT (Payment_ID INT PRIMARY KEY, Booking_ID INT UNIQUE, Amount DECIMAL(10, 2) NOT NULL, Payment_Method VARCHAR(50), Transaction_Date DATE, FOREIGN KEY (Booking_ID) REFERENCES BOOKING (Booking_ID));

INSERT INTO CATEGORY VALUES
(1, 'Programming', 'Software engineering and coding'),
(2, 'Mathematics', 'Calculus, Algebra, and Statistics'),
(3, 'Languages', 'Foreign language tutoring');

INSERT INTO STUDENT VALUES
(1, 'Alice Smith', 'alice@university.edu', '555-1234', 'Computer Science', 3),
(2, 'Bob Johnson', 'bob@university.edu', '555-5678', 'Mathematics', 2),
(3, 'Charlie Davis', 'charlie@university.edu', '555-9012', 'Literature', 1),
(4, 'Diana Prince', 'diana@university.edu', '555-1111', 'History', 4);

INSERT INTO VENUE VALUES
(1, 'Science Building', '101A', 30),
(2, 'Library', 'Study Room 4', 4),
(3, 'Mathematics Hall', '202B', 50);

INSERT INTO SKILL VALUES
(1, 'React JS', 'Intermediate', 1),
(2, 'Node JS', 'Advanced', 1),
(3, 'Calculus I', 'Beginner', 2),
(4, 'Spanish Conversation', 'Intermediate', 3);

INSERT INTO TUTOR_LISTING VALUES
(1, 1, 1, 20.00, 2),
(2, 1, 2, 25.00, 3),
(3, 2, 3, 15.00, 1),
(4, 3, 4, 18.00, 2);

INSERT INTO BOOKING VALUES
(1, 2, 1, 1, '2026-04-05', '14:00', '15:00', 'Confirmed'),
(2, 3, 3, 2, '2026-04-06', '10:00', '11:00', 'Confirmed');

INSERT INTO FEEDBACK VALUES
(1, 1, 5, 'Great React session, very clear explanations.', '2026-04-05 15:30:00'),
(2, 2, 4, 'Good math help but started a bit late.', '2026-04-06 11:15:00');

INSERT INTO PAYMENT VALUES
(1, 1, 20.00, 'Credit Card', '2026-04-05'),
(2, 2, 15.00, 'PayPal', '2026-04-06');
