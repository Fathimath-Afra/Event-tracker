const express = require('express');
const router = express.Router();
const { getVenues, createVenue } = require('../controllers/venueController');
const protect = require('../middleware/auth/authenticate');
const authorize = require('../middleware/auth/authorize');

// Admins and Artists can access venue routes
router.route('/')
    .get(protect, authorize('admin', 'artist', 'user'), getVenues)
    .post(protect, authorize('admin', 'artist'), createVenue);

module.exports = router;
