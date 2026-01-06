const { logger } = require('../../utils/logger');

module.exports = (error, req, res, next) => {
  logger.error('Unexpected error occured', {
    payload: {
      message: error.message,
      stack: error.stack,
      name: error.name,
      path: req.path,
      method: req.method,
    },
  });

  res.status(500).json({
    success: false,
    error: 'Something went wrong',
  });
};
