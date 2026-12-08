require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDatabase = require('./config/database');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandlers');
require('./listeners/notificationListener');

const app = express();
app.set('etag', false);
app.use(requestLogger);
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (req, res) => res.json({ success: true, message: 'SwiftParcel API is running' }));
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/hubs', require('./routes/hubRoutes'));
app.use('/api/v1/parcels', require('./routes/parcelRoutes'));
app.use('/api/v1/admin', require('./routes/adminRoutes'));
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT) || 5000;
connectDatabase()
  .then(() => app.listen(port, () => console.log(`[SERVER] Listening on port ${port}`)))
  .catch((error) => {
    console.error('[DB] Failed to connect:', error.message);
    process.exitCode = 1;
  });
