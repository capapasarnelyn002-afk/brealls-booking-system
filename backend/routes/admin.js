const express = require('express')
const router = express.Router()
const db = require('../db')

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({
        message: 'Username and password are required.'
      })
    }

    const [rows] = await db.query(
      'SELECT * FROM admins WHERE username = ? AND password = ? LIMIT 1',
      [username, password]
    )

    if (rows.length === 0) {
      return res.status(401).json({
        message: 'Invalid username or password.'
      })
    }

    res.json({
      message: 'Login successful.'
    })
  } catch (error) {
    res.status(500).json({
      message: error.message
    })
  }
})

router.get('/stats', async (req, res) => {
  try {
    const [[totalBookings]] = await db.query(
      'SELECT COUNT(*) AS count FROM bookings'
    )

    const [[pendingBookings]] = await db.query(`
      SELECT COUNT(*) AS count
      FROM bookings
      WHERE status IN ('pending', 'pending_verification', 'payment_pending')
    `)

    const [[approvedBookings]] = await db.query(`
      SELECT COUNT(*) AS count
      FROM bookings
      WHERE status IN ('approved', 'confirmed')
    `)

    const [[totalAccommodations]] = await db.query(
      'SELECT COUNT(*) AS count FROM accommodations'
    )

    res.json({
      totalBookings: totalBookings.count,
      pendingBookings: pendingBookings.count,
      approvedBookings: approvedBookings.count,
      totalAccommodations: totalAccommodations.count
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router