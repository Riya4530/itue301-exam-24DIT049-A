
const express = require('express');
const mongoose = require('mongoose');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();

const FLOW = [
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered'
];

// BOOK A PARCEL - CUSTOMER
router.post(
  '/',
  authGuard,
  authorize('customer'),
  validateParcel,
  async (req, res, next) => {
    try {
      const { originHubId, destinationCity, weightKg, serviceType } = req.body;

      if (!mongoose.isValidObjectId(originHubId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid origin hub ID'
        });
      }

      const hub = await Hub.findById(originHubId);

      if (!hub || !hub.isOperational) {
        return res.status(400).json({
          success: false,
          message: 'Origin hub does not exist or is not operational'
        });
      }

      const customer = await Customer.findById(req.user.id);

      if (!customer) {
        return res.status(404).json({
          success: false,
          message: 'Customer not found'
        });
      }

      let charge = 50 + 20 * Number(weightKg);

      if (serviceType === 'express') {
        charge *= 1.5;
      }

      charge = Math.round(charge);

      const trackingId =
        'SP' + Date.now() + Math.floor(1000 + Math.random() * 9000);

      const parcel = await Parcel.create({
        trackingId,
        customerId: req.user.id,
        originHubId,
        destinationCity,
        weightKg: Number(weightKg),
        serviceType,
        charge
      });

      parcelEvents.emit('parcel-booked', {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer.email,
      });

      res.status(201).json({
        success: true,
        message: 'Parcel booked successfully',
        parcel
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET ALL PARCELS - AGENT
router.get(
  '/',
  authGuard,
  authorize('agent'),
  async (req, res, next) => {
    try {
      const parcels = await Parcel.find()
        .populate('originHubId', 'name city')
        .populate('customerId', 'name email')
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        count: parcels.length,
        parcels
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET MY PARCELS - CUSTOMER
router.get(
  '/my',
  authGuard,
  authorize('customer'),
  async (req, res, next) => {
    try {
      const parcels = await Parcel.find({
        customerId: req.user.id
      })
        .populate('originHubId', 'name city')
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        count: parcels.length,
        parcels
      });
    } catch (error) {
      next(error);
    }
  }
);

// CANCEL PARCEL - OWNER ONLY
router.patch(
  '/:id/cancel',
  authGuard,
  authorize('customer'),
  async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid parcel ID'
        });
      }

      const parcel = await Parcel.findById(req.params.id);

      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: 'Parcel not found'
        });
      }

      if (parcel.customerId.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You cannot cancel another customer parcel'
        });
      }

      if (parcel.status !== 'booked') {
        return res.status(400).json({
          success: false,
          message: 'Only booked parcels can be cancelled'
        });
      }

      parcel.status = 'cancelled';
      await parcel.save();

      res.json({
        success: true,
        message: 'Parcel cancelled successfully',
        parcel
      });
    } catch (error) {
      next(error);
    }
  }
);
// GET ALL PARCELS - AGENT
router.get(
  '/',
  authGuard,
  authorize('agent'),
  async (req, res, next) => {
    try {
      const parcels = await Parcel.find()
        .populate('customerId', 'name email')
        .populate('originHubId', 'name city')
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        count: parcels.length,
        parcels
      });
    } catch (error) {
      next(error);
    }
  }
);
// UPDATE PARCEL STATUS - AGENT
router.patch(
  '/:id/status',
  authGuard,
  authorize('agent'),
  async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid parcel ID'
        });
      }

      const { status } = req.body;

      const parcel = await Parcel.findById(req.params.id);

      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: 'Parcel not found'
        });
      }

      const currentIndex = FLOW.indexOf(parcel.status);
      const nextIndex = FLOW.indexOf(status);

      if (
        currentIndex === -1 ||
        nextIndex !== currentIndex + 1
      ) {
        return res.status(400).json({
          success: false,
          message: 'Parcel must move to the next status only'
        });
      }

      parcel.status = status;
      await parcel.save();

      res.json({
        success: true,
        message: 'Parcel status updated',
        parcel
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
