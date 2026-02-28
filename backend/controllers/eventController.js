const Event = require('../models/Event');
const Venue = require('../models/Venue');

// @desc    Get logged in artist's events
// @route   GET /api/events/artist
// @access  Private (Artist)
const getArtistEvents = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const totalEvents = await Event.countDocuments({ artist: req.user.id });
        const events = await Event.find({ artist: req.user.id })
            .populate('venue', 'name address location capacity')
            .sort({ date: 1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            events,
            page,
            pages: Math.ceil(totalEvents / limit),
            totalEvents
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error retrieving artist events' });
    }
};

// @desc    Create a new event
// @route   POST /api/events
// @access  Private (Artist)
const createEvent = async (req, res) => {
    try {
        const { name, venueId, date, description, ticketLink, ticketPrice } = req.body;

        if (!name || !venueId || !date) {
            return res.status(400).json({ message: 'Please provide event name, venue, and date' });
        }

        // Validate that the venue exists
        const venueExists = await Venue.findById(venueId);
        if (!venueExists) {
            return res.status(404).json({ message: 'Venue not found' });
        }

        const event = await Event.create({
            name,
            artist: req.user.id,
            venue: venueId,
            date: new Date(date),
            description: description || '',
            ticketLink: ticketLink || '',
            ticketPrice: ticketPrice !== undefined ? Number(ticketPrice) : 0
        });

        const outputEvent = await event.populate('venue', 'name address');
        res.status(201).json(outputEvent);

    } catch (error) {
        if (error.code === 11000) { // MongoDB duplicate key error code
            return res.status(400).json({
                message: 'You already have an event scheduled at this venue on this date.'
            });
        }
        console.error(error);
        res.status(500).json({ message: 'Server error creating event' });
    }
};

// @desc    Update an event
// @route   PUT /api/events/:id
// @access  Private (Artist)
const updateEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if event belongs to artist
        if (event.artist.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized to update this event' });
        }

        const { name, venueId, date, description, ticketLink, ticketPrice } = req.body;

        if (venueId) {
            const venueExists = await Venue.findById(venueId);
            if (!venueExists) {
                return res.status(404).json({ message: 'Venue not found' });
            }
        }

        const updatedEvent = await Event.findByIdAndUpdate(
            req.params.id,
            {
                name: name || event.name,
                venue: venueId || event.venue,
                date: date ? new Date(date) : event.date,
                description: description !== undefined ? description : event.description,
                ticketLink: ticketLink !== undefined ? ticketLink : event.ticketLink,
                ticketPrice: ticketPrice !== undefined ? Number(ticketPrice) : event.ticketPrice
            },
            { new: true }
        ).populate('venue', 'name address');

        res.status(200).json(updatedEvent);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error updating event' });
    }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private (Artist)
const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if event belongs to artist
        if (event.artist.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized to delete this event' });
        }

        await event.deleteOne();
        res.status(200).json({ id: req.params.id, message: 'Event removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error deleting event' });
    }
};

// Public endpoint to view all upcoming events
// @desc    Get all events
// @route   GET /api/events
// @access  Public
const getAllEvents = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const filter = { date: { $gte: new Date() } };
        const totalEvents = await Event.countDocuments(filter);
        const events = await Event.find(filter)
            .populate('artist', 'name genre bio')
            .populate('venue', 'name address location capacity')
            .sort({ date: 1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            events,
            page,
            pages: Math.ceil(totalEvents / limit),
            totalEvents
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error retrieving events' });
    }
};

module.exports = {
    getArtistEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    getAllEvents
};
