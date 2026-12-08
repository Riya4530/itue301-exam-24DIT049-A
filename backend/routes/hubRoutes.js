
const express = require('express');
const mongoose = require('mongoose');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// GET ALL HUBS
router.get('/', async (req, res, next) => {
  try {
    const hubs = await Hub.find().sort({ name: 1 });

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
