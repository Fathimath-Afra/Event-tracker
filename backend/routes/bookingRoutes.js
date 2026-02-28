const express = require('express');
const router = express.Router();
const { createBooking, processPayment, getUserBookings } = require('../controllers/bookingController');
const protect = require('../middleware/auth/authenticate');
const authorize = require('../middleware/auth/authorize');

// All booking routes require authentication and fan role
router.route('/')
    .get(protect, authorize('fan'), getUserBookings)
    .post(protect, authorize('fan'), createBooking);

router.route('/:id/pay')
    .post(protect, authorize('fan'), processPayment);

module.exports = router;
