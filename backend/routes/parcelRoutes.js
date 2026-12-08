const crypto = require('crypto');
const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;
    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
    }

    const baseCharge = 50 + 20 * weightKg;
    const charge = Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge);
    const parcel = await Parcel.create({
      trackingId: `SP${Date.now()}${crypto.randomInt(1000, 10000)}`,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge
    });
    const customer = await Customer.findById(req.user.id).select('email');
    if (!customer) {
      await Parcel.deleteOne({ _id: parcel._id });
      return res.status(401).json({ success: false, message: 'Customer account no longer exists' });
    }
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer.email
    });
    return res.status(201).json({ success: true, data: { parcel } });
  } catch (error) {
    return next(error);
  }
});

router.get('/agent', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .populate('customerId', 'name')
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ success: true, data: { parcels } });
  } catch (error) {
    return next(error);
  }
});

router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });
    return res.json({ success: true, data: { parcels } });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You may only cancel your own parcels' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    return res.json({ success: true, data: { parcel } });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found' });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    const nextIndex = FLOW.indexOf(req.body.status);
    if (currentIndex < 0 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({ success: false, message: 'Parcel status must move exactly one step forward' });
    }

    parcel.status = req.body.status;
    await parcel.save();
    return res.json({ success: true, data: { parcel } });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
