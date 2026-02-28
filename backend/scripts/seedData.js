const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

// Models
const User = require('../models/User');
const Venue = require('../models/Venue');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

dotenv.config({ path: path.join(__dirname, '../.env') });

const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
};

const seedData = async () => {
    try {
        console.log('🚀 Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected.');

        // Clear existing data
        console.log('🧹 Clearing existing data...');
        await User.deleteMany({});
        await Venue.deleteMany({});
        await Event.deleteMany({});
        await Booking.deleteMany({});
        console.log('✅ Data cleared.');

        const password = await hashPassword('password123');

        // 1. Create Venues (200)
        console.log('🏗️  Creating 200 venues...');
        const venues = [];
        for (let i = 0; i < 200; i++) {
            venues.push({
                name: faker.company.name() + ' Arena',
                address: faker.location.streetAddress() + ', ' + faker.location.city(),
                location: {
                    type: 'Point',
                    coordinates: [
                        parseFloat(faker.location.longitude()),
                        parseFloat(faker.location.latitude())
                    ]
                },
                capacity: faker.number.int({ min: 50, max: 20000 })
            });
        }
        const createdVenues = await Venue.insertMany(venues);
        console.log(`✅ ${createdVenues.length} Venues created.`);

        // 2. Create Artists (500)
        console.log('🎤 Creating 500 artists...');
        const artists = [];
        const genres = ['Rock', 'Pop', 'Jazz', 'Electronic', 'Hip Hop', 'Classical', 'Metal', 'Blues'];
        for (let i = 0; i < 500; i++) {
            artists.push({
                name: faker.person.fullName(),
                email: faker.internet.email().toLowerCase(),
                password,
                role: 'artist',
                genre: [faker.helpers.arrayElement(genres)],
                bio: faker.lorem.paragraph()
            });
        }
        const createdArtists = await User.insertMany(artists);
        console.log(`✅ ${createdArtists.length} Artists created.`);

        // 3. Create Fans (1000)
        console.log('👥 Creating 1000 fans...');
        const fans = [];
        for (let i = 0; i < 1000; i++) {
            fans.push({
                name: faker.person.fullName(),
                email: faker.internet.email().toLowerCase(),
                password,
                role: 'user'
            });
        }
        const createdFans = await User.insertMany(fans);
        console.log(`✅ ${createdFans.length} Fans created.`);

        // 4. Create Events (Each artist creates ~10 events)
        console.log('📅 Creating events...');
        const events = [];
        for (const artist of createdArtists) {
            const numEvents = faker.number.int({ min: 8, max: 12 });
            for (let j = 0; j < numEvents; j++) {
                const venue = faker.helpers.arrayElement(createdVenues);
                events.push({
                    name: `${artist.name} Live at ${venue.name}`,
                    artist: artist._id,
                    venue: venue._id,
                    date: faker.date.future(),
                    description: faker.lorem.sentence(),
                    ticketLink: faker.internet.url()
                });
            }
        }
        const createdEvents = await Event.insertMany(events);
        console.log(`✅ ${createdEvents.length} Events created.`);

        // 5. Create Bookings (Each fan books 4-6 events)
        console.log('🎫 Creating bookings...');
        const bookings = [];
        for (const fan of createdFans) {
            const numBookings = faker.number.int({ min: 4, max: 6 });
            const selectedEvents = faker.helpers.arrayElements(createdEvents, numBookings);

            for (const event of selectedEvents) {
                bookings.push({
                    user: fan._id,
                    event: event._id,
                    status: 'confirmed'
                });
            }
        }
        const createdBookings = await Booking.insertMany(bookings);
        console.log(`✅ ${createdBookings.length} Bookings created.`);

        console.log('\n🌟 Simulation Completed Successfully!');
        process.exit();
    } catch (err) {
        console.error('❌ Simulation Error:', err);
        process.exit(1);
    }
};

seedData();
