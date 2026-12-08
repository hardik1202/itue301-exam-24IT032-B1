require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');
const Parcel = require('./models/Parcel');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const hubs = [
    { name: 'Ahmedabad Central', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Surat Gateway', city: 'Surat', pincode: '395003', isOperational: true },
    { name: 'Vadodara North', city: 'Vadodara', pincode: '390001', isOperational: false }
  ];
  const seededHubs = {};
  for (const hub of hubs) {
    const savedHub = await Hub.findOneAndUpdate(
      { pincode: hub.pincode },
      hub,
      { upsert: true, new: true, runValidators: true }
    );
    seededHubs[hub.city] = savedHub._id;
  }
  const demoUsers = [
    { name: 'SwiftParcel Demo Customer', email: 'customer.demo@swiftparcel.local', password: 'CustomerDemo123!', role: 'customer' },
    { name: 'SwiftParcel Demo Agent', email: 'agent.demo@swiftparcel.local', password: 'AgentDemo123!', role: 'agent' },
    { name: 'SwiftParcel Demo Admin', email: 'admin.demo@swiftparcel.local', password: 'AdminDemo123!', role: 'admin' }
  ];
  const seededUsers = {};
  for (const user of demoUsers) {
    const password = await bcrypt.hash(user.password, 10);
    const savedUser = await Customer.findOneAndUpdate(
      { email: user.email },
      { name: user.name, email: user.email, password, role: user.role },
      { upsert: true, new: true, runValidators: true }
    );
    seededUsers[user.role] = savedUser._id;
  }

  const sampleParcels = [
    { trackingId: 'SP-DEMO-24001', originHubId: seededHubs.Ahmedabad, destinationCity: 'Surat', weightKg: 2, serviceType: 'express', charge: 135, status: 'in-transit' },
    { trackingId: 'SP-DEMO-24002', originHubId: seededHubs.Surat, destinationCity: 'Mumbai', weightKg: 1.5, serviceType: 'standard', charge: 80, status: 'booked' },
    { trackingId: 'SP-DEMO-24003', originHubId: seededHubs.Ahmedabad, destinationCity: 'Pune', weightKg: 0.8, serviceType: 'express', charge: 99, status: 'out-for-delivery' },
    { trackingId: 'SP-DEMO-24004', originHubId: seededHubs.Surat, destinationCity: 'Vadodara', weightKg: 5, serviceType: 'standard', charge: 150, status: 'delivered' }
  ];
  for (const parcel of sampleParcels) {
    await Parcel.findOneAndUpdate(
      { trackingId: parcel.trackingId },
      { $setOnInsert: { ...parcel, customerId: seededUsers.customer } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }

  console.log('[SEED] Sample hubs, demo users, and customer-owned demo parcels are ready');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('[SEED] Failed:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
