require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const hubs = [
    { name: 'Ahmedabad Central', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Surat Gateway', city: 'Surat', pincode: '395003', isOperational: true },
    { name: 'Vadodara North', city: 'Vadodara', pincode: '390001', isOperational: false }
  ];
  for (const hub of hubs) {
    await Hub.findOneAndUpdate({ pincode: hub.pincode }, hub, { upsert: true, new: true, runValidators: true });
  }
  const demoUsers = [
    { name: 'SwiftParcel Demo Customer', email: 'customer.demo@swiftparcel.local', password: 'CustomerDemo123!', role: 'customer' },
    { name: 'SwiftParcel Demo Agent', email: 'agent.demo@swiftparcel.local', password: 'AgentDemo123!', role: 'agent' },
    { name: 'SwiftParcel Demo Admin', email: 'admin.demo@swiftparcel.local', password: 'AdminDemo123!', role: 'admin' }
  ];
  for (const user of demoUsers) {
    const password = await bcrypt.hash(user.password, 10);
    await Customer.findOneAndUpdate(
      { email: user.email },
      { name: user.name, email: user.email, password, role: user.role },
      { upsert: true, new: true, runValidators: true }
    );
  }
  console.log('[SEED] Sample hubs and customer, agent, and admin demo users are ready');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('[SEED] Failed:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
