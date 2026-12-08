const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const HUBS = [
  {
    name: 'Ahmedabad Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Vadodara Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false,
  },
];

async function seedHubs() {
  try {
    await connectDB();

    for (const hub of HUBS) {
      await Hub.updateOne(
        { name: hub.name, pincode: hub.pincode },
        { $set: hub },
        { upsert: true, runValidators: true }
      );
    }

    const totalHubs = await Hub.countDocuments();
    console.log(`Hub seeding complete. Total hubs in database: ${totalHubs}`);
  } catch (error) {
    console.error(`Failed to seed hubs: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedHubs();
