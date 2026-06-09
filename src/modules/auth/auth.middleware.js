const AppError = require('../../shared/errors/AppError');

function optionalAuth(req, _res, next) {
  req.user = null;
  next();
}

function requireAuth(req, _res, next) {
  if (!req.user) {
    return next(AppError.unauthorized('Authentication required'));
  }
  next();
}

module.exports = { optionalAuth, requireAuth };
