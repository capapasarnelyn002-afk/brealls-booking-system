// models/booking.js (Booking schema)
const mongoose = require('mongoose');

// Define the schema for booking
const bookingSchema = new mongoose.Schema({
  customerName: String,
  accommodation: String,
  checkInDate: Date,
  checkOutDate: Date,
  status: { type: String, default: 'pending' },
  totalAmount: Number,
  // Additional fields as required for your system
});

// Create the model
const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;