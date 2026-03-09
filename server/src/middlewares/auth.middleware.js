const jwt = require('jsonwebtoken');
const config = require('../config');
const ApiError = require('../utils/apiError.util');
const User = require('../models/User.model');

/**
 * Authentication middleware
 * Verifies JWT access token from Authorization header
 */
const authenticate = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Access token is required');
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      throw ApiError.unauthorized('Access token is required');
    }

    const decoded = jwt.verify(token, config.jwt.secret);

    // Verify user still exists
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      throw ApiError.unauthorized('User no longer exists');
    }

    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (error) {
    if (error instanceof ApiError) {
      return next(error);
    }
    next(ApiError.unauthorized('Invalid or expired token'));
  }
};

module.exports = authenticate;
