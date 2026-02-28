const Venue = require('../models/Venue');

// @desc    Get all venues
// @route   GET /api/venues
// @access  Private/Admin
const getVenues = async (req, res) => {
    try {
        const venues = await Venue.find({});
        res.status(200).json(venues);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error retrieving venues' });
    }
};

// @desc    Create new venue
// @route   POST /api/venues
// @access  Private/Admin
const createVenue = async (req, res) => {
    try {
        const { name, address, coordinates, capacity } = req.body;

        if (!name || !address || !coordinates || coordinates.length !== 2) {
            return res.status(400).json({ message: 'Please provide name, address, and valid coordinates [lng, lat]' });
        }

        const venue = await Venue.create({
            name,
            address,
            location: {
                type: 'Point',
                coordinates
            },
            capacity: capacity || 0
        });

        res.status(201).json(venue);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error creating venue' });
    }
};

module.exports = {
    getVenues,
    createVenue
};
