function notFound(req, res) {
  return res.status(404).json({ success: false, message: 'Route not found' });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: 'Validation failed' });
  }

  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'value';
    return res.status(409).json({ success: false, message: `${field} already exists` });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid identifier or value' });
  }

  console.error('[ERROR]', error.message);
  return res.status(500).json({ success: false, message: 'Internal server error' });
}

module.exports = { notFound, errorHandler };
