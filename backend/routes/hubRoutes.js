
const express = require('express');
const mongoose = require('mongoose');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

const hubCache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'hubs:all';

// GET ALL HUBS
router.get('/', async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.json({
        success: true,
        count: cachedHubs.length,
        hubs: cachedHubs
      });
    }

    const hubs = await Hub.find().sort({ name: 1 });
    hubCache.set(HUBS_CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');

    res.json({
      success: true,
      count: hubs.length,
      hubs
    });
  } catch (error) {
    next(error);
  }
});

// TOGGLE HUB OPERATIONAL STATUS - AGENT
router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid hub ID'
      });
    }

    const { isOperational } = req.body;

    if (typeof isOperational !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isOperational must be true or false'
      });
    }

    const hub = await Hub.findByIdAndUpdate(
      req.params.id,
      { isOperational },
      { new: true, runValidators: true }
    );

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found'
      });
    }

    hubCache.del(HUBS_CACHE_KEY);

    res.json({
      success: true,
      message: 'Hub updated successfully',
      hub
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
