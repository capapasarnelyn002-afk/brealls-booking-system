const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const db = require('./backend/db'); // Import db.js

dotenv.config();  // Load environment variables

const app = express();

// Enable CORS for all origins
app.use(cors());

// Middleware to parse incoming request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// Define routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Example route for querying bookings
app.get('/bookings', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM bookings');  // Query the bookings table
    res.json(rows);  // Send the result as JSON to the client
  } catch (error) {
    console.error('Error querying database:', error);
    res.status(500).json({ message: 'Server error while fetching bookings' });
  }
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});