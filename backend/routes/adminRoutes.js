const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');

const router = express.Router();

router.get('/summary', authGuard, authorize('admin'), async (req, res, next) => {
  try {
    const [
      customers,
      agents,
      admins,
      hubs,
      operationalHubs,
      parcels,
      statusBreakdown,
      recentParcels
    ] = await Promise.all([
      Customer.countDocuments({ role: 'customer' }),
      Customer.countDocuments({ role: 'agent' }),
      Customer.countDocuments({ role: 'admin' }),
      Hub.countDocuments(),
      Hub.countDocuments({ isOperational: true }),
      Parcel.countDocuments(),
      Parcel.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Parcel.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('customerId', 'name')
        .populate('originHubId', 'name city')
        .lean()
    ]);

    return res.json({
      success: true,
      data: {
        stats: { customers, agents, admins, hubs, operationalHubs, parcels },
        statusBreakdown,
        recentParcels
      }
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
