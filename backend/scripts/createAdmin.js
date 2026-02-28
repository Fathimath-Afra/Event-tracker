const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');

dotenv.config({ path: path.join(__dirname, '../.env') });

const createAdmin = async () => {
    try {
        console.log('🚀 Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected.');

        const email = 'admin@sonar.com';
        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            console.log('⚠️ Admin already exists.');
            process.exit();
        }

        const salt = await bcrypt.genSalt(10);
        const password = await bcrypt.hash('admin123', salt);

        const admin = new User({
            name: 'System Admin',
            email,
            password,
            role: 'admin'
        });

        await admin.save();
        console.log('✅ Admin user created successfully!');
        console.log('Email: admin@sonar.com');
        console.log('Password: admin123');

        process.exit();
    } catch (err) {
        console.error('❌ Error creating admin:', err);
        process.exit(1);
    }
};

createAdmin();
