const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const userRoutes = require('./routes/users');
const skillRoutes = require('./routes/skills');
const venueRoutes = require('./routes/venues');
const bookingRoutes = require('./routes/bookings');
const reviewRoutes = require('./routes/reviews');

app.use('/api/users', userRoutes);
app.use('/api', skillRoutes);
app.use('/api/venues', venueRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api', reviewRoutes);

app.listen(PORT, () => {
    console.log(`Backend server running on port ${PORT}`);
});
