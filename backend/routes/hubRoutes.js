const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });
const HUBS_KEY = 'hubs:all';

router.get('/', async (req, res, next) => {
  try {
    const cachedHubs = cache.get(HUBS_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, data: { hubs: cachedHubs } });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    cache.set(HUBS_KEY, hubs);
    res.set('X-Cache', 'MISS');
    return res.json({ success: true, data: { hubs } });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({ success: false, message: 'Hub not found' });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(HUBS_KEY);
    return res.json({ success: true, data: { hub } });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
