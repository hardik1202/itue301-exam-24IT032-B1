const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'name, email, and password are required' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const customer = await Customer.create({ name, email, password: hashedPassword, phone, role: 'customer' });
    return res.status(201).json({
      success: true,
      data: { customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone, role: customer.role } }
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const customer = await Customer.findOne({ email }).select('+password');
    if (!customer || !(await bcrypt.compare(password || '', customer.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: customer.id, role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    return res.json({
      success: true,
      data: {
        token,
        customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone, role: customer.role }
      }
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
