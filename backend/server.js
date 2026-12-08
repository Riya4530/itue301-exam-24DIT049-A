require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

// Register Mongoose models
require('./models/Customer');
require('./models/Hub');
require('./models/Parcel');

const app = express();

// Parse incoming JSON request bodies
app.use(express.json());

// Health check endpoint returning server and database status
app.get('/health', (req, res) => {
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  const readyState = mongoose.connection.readyState;

  res.status(readyState === 1 ? 200 : 503).json({
    server: 'running',
    database: dbStates[readyState] || 'unknown',
    models: mongoose.modelNames(),
  });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`SwiftParcel backend server running on port ${PORT}`);
  });
}

startServer();
