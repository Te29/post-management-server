const AppException = require('./app.exception');

class ConflictException extends AppException {
  constructor(message, payload) {
    super(409, message, payload);
  }
}

module.exports = ConflictException;
