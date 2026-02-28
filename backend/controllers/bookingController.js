const Booking = require('../models/Booking');
const Event = require('../models/Event');

// @desc    Create a booking for an event
// @route   POST /api/bookings
// @access  Private (Fan)
const createBooking = async (req, res) => {
    try {
        const { eventId } = req.body;

        if (!eventId) {
            return res.status(400).json({ message: 'Please provide an event ID' });
        }

        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if event is in the past
        if (new Date(event.date) < new Date()) {
            return res.status(400).json({ message: 'Cannot book tickets for past events' });
        }

        // Check for existing booking
        const existingBooking = await Booking.findOne({ user: req.user.id, event: eventId });
        if (existingBooking) {
            return res.status(400).json({ message: 'You have already booked a ticket for this event' });
        }

        const booking = await Booking.create({
            user: req.user.id,
            event: eventId,
            amount: event.ticketPrice,
            status: 'confirmed',
            paymentStatus: 'pending'
        });

        const populatedBooking = await booking.populate([
            { path: 'event', populate: { path: 'venue', select: 'name address' } }
        ]);

        res.status(201).json(populatedBooking);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'You have already booked a ticket for this event' });
        }
        console.error(error);
        res.status(500).json({ message: 'Server error creating booking' });
    }
};

// @desc    Process payment for a booking
// @route   POST /api/bookings/:id/pay
// @access  Private (Fan)
const processPayment = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Verify the booking belongs to the logged-in user
        if (booking.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized to pay for this booking' });
        }

        if (booking.paymentStatus === 'paid') {
            return res.status(400).json({ message: 'This booking has already been paid' });
        }

        const { cardNumber, expiryDate, cvv, cardName } = req.body;

        // Basic payment field validation (simulated gateway)
        if (!cardNumber || !expiryDate || !cvv || !cardName) {
            return res.status(400).json({ message: 'Please provide complete payment details' });
        }

        // Simulate payment processing: cards ending in 0000 fail
        const lastFour = cardNumber.replace(/\s/g, '').slice(-4);
        if (lastFour === '0000') {
            booking.paymentStatus = 'failed';
            await booking.save();
            return res.status(402).json({ message: 'Payment failed. Please use a different card.' });
        }

        booking.paymentStatus = 'paid';
        await booking.save();

        const populatedBooking = await booking.populate([
            { path: 'event', populate: { path: 'venue', select: 'name address' } }
        ]);

        res.status(200).json({ message: 'Payment successful!', booking: populatedBooking });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error processing payment' });
    }
};

// @desc    Get all bookings for the logged-in user
// @route   GET /api/bookings
// @access  Private (Fan)
const getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user.id })
            .populate({
                path: 'event',
                populate: [
                    { path: 'venue', select: 'name address location' },
                    { path: 'artist', select: 'name genre' }
                ]
            })
            .sort({ createdAt: -1 });

        res.status(200).json(bookings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error retrieving bookings' });
    }
};

module.exports = { createBooking, processPayment, getUserBookings };
