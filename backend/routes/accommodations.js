// routes/accommodations.js
const express = require('express');
const router = express.Router();

// Example accommodation route (add your actual data and methods)
router.get('/', (req, res) => {
  res.json([{ name: 'Room 1', price: 1000 }, { name: 'Cottage 1', price: 1500 }]);
});

module.exports = router;