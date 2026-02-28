const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    artist: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    venue: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Venue',
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    description: {
        type: String,
        default: ''
    },
    ticketLink: {
        type: String,
        default: ''
    },
    ticketPrice: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

// Add compound unique index to prevent duplicate events for the same artist at the same venue on the same date
eventSchema.index({ artist: 1, venue: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Event', eventSchema);
