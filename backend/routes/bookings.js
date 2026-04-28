const express = require('express');
const router = express.Router();
const db = require('../db');  // Import the database connection

// Get all bookings
router.get('/bookings', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM bookings');  // Running the query
    res.json(rows);  // Send the result as JSON to the client
  } catch (error) {
    console.error('Error querying database:', error);
    res.status(500).json({ message: 'Server error while fetching bookings' });
  }
});

// Create a new booking
router.post('/bookings', async (req, res) => {
  const { fullName, email, accommodation, checkInDate, checkOutDate, numberOfGuests, totalAmount } = req.body;

  try {
    const [result] = await db.query('INSERT INTO bookings (fullName, email, accommodation, checkInDate, checkOutDate, numberOfGuests, totalAmount) VALUES (?, ?, ?, ?, ?, ?, ?)', 
    [fullName, email, accommodation, checkInDate, checkOutDate, numberOfGuests, totalAmount]);

    res.status(201).json({ message: 'Booking created successfully', bookingId: result.insertId });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ message: 'Server error while creating booking' });
  }
});

// Add an item (e.g., additional room or service) to an existing booking
router.post('/:bookingId/add-item', async (req, res) => {
  const { bookingId } = req.params;
  const { accommodation, checkInDate, checkOutDate, price } = req.body;

  try {
    await db.query('INSERT INTO booking_items (bookingId, accommodation, checkInDate, checkOutDate, price) VALUES (?, ?, ?, ?, ?)', 
    [bookingId, accommodation, checkInDate, checkOutDate, price]);

    const [totalAmountResult] = await db.query('SELECT SUM(price) as totalAmount FROM booking_items WHERE bookingId = ?', [bookingId]);
    const totalAmount = totalAmountResult[0].totalAmount;

    await db.query('UPDATE bookings SET totalAmount = ? WHERE id = ?', [totalAmount, bookingId]);

    res.status(200).json({ message: 'Item added to booking and total updated' });
  } catch (error) {
    console.error('Error adding item to booking:', error);
    res.status(500).json({ message: 'Server error while adding item to booking' });
  }
});

// Remove an item from the booking
router.delete('/:bookingId/items/:itemId', async (req, res) => {
  const { bookingId, itemId } = req.params;

  try {
    await db.query('DELETE FROM booking_items WHERE id = ? AND bookingId = ?', [itemId, bookingId]);

    const [totalAmountResult] = await db.query('SELECT SUM(price) as totalAmount FROM booking_items WHERE bookingId = ?', [bookingId]);
    const totalAmount = totalAmountResult[0].totalAmount;

    await db.query('UPDATE bookings SET totalAmount = ? WHERE id = ?', [totalAmount, bookingId]);

    res.status(200).json({ message: 'Item removed from booking' });
  } catch (error) {
    console.error('Error removing item from booking:', error);
    res.status(500).json({ message: 'Server error while removing item from booking' });
  }
});

module.exports = router;