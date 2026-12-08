const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', (details) => {
  (async () => {
    const timestamp = () => new Date().toISOString();
    console.log(`[NOTIFY] start ${timestamp()} ${details.trackingId} -> ${details.destinationCity}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`[NOTIFY] done ${timestamp()} ${details.trackingId} (${details.customerEmail})`);
  })().catch((error) => {
    console.error(`[NOTIFY] failed ${new Date().toISOString()}`, error.message);
  });
});
