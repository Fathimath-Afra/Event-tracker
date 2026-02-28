const mongoose = require('mongoose');

const venueSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    address: {
        type: String,
        required: true
    },
    location: {
        type: {
            type: String,
            enum: ['Point'],
            required: true,
            default: 'Point'
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            required: true
        }
    },
    capacity: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

// Create a 2dsphere index on the location field for geospatial queries
venueSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Venue', venueSchema);
