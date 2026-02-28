const express = require('express');
const router = express.Router();
const { getArtistEvents, createEvent, updateEvent, deleteEvent, getAllEvents } = require('../controllers/eventController');
const protect = require('../middleware/auth/authenticate');
const authorize = require('../middleware/auth/authorize');

router.route('/')
    .get(getAllEvents)
    .post(protect, authorize('artist'), createEvent);

router.route('/artist')
    .get(protect, authorize('artist'), getArtistEvents);

router.route('/:id')
    .put(protect, authorize('artist'), updateEvent)
    .delete(protect, authorize('artist'), deleteEvent);

module.exports = router;
