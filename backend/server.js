require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const registerNotificationListener = require('./listeners/notificationListener');

// Register Mongoose models
require('./models/Customer');
require('./models/Hub');
require('./models/Parcel');

// Route imports
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();
app.use(express.json({ type: ['application/json', 'text/plain'] }));
app.use(express.urlencoded({ extended: true }));
app.use(express.urlencoded({ extended: true }));

// Global middleware: CORS -> requestLogger -> express.json()
app.use(cors());
app.use(requestLogger);
app.use((req, res, next) => {
  console.log('CONTENT TYPE:', req.headers['content-type']);
  console.log('REQUEST BODY:', req.body);
  next();
});
app.use(express.json({ type: ['application/json', 'text/plain'] }));
app.use(express.urlencoded({ extended: true }));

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

// API v1 routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 404 handler after all routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  registerNotificationListener();

  app.listen(PORT, () => {
    console.log(`SwiftParcel backend server running on port ${PORT}`);
  });
}

startServer();
