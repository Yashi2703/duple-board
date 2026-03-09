const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User.model');
const RefreshToken = require('../models/RefreshToken.model');
const ApiError = require('../utils/apiError.util');

class AuthService {
  /**
   * Generate JWT access token
   */
  static generateAccessToken(user) {
    return jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      config.jwt.secret,
      { expiresIn: config.jwt.accessExpiry }
    );
  }

  /**
   * Generate and store refresh token
   */
  static async generateRefreshToken(userId) {
    const { rawToken, hashedToken } = RefreshToken.generateToken();

    // Calculate expiry (parse '7d' format)
    const match = config.jwt.refreshExpiry.match(/^(\d+)([dhms])$/);
    const multipliers = { d: 86400000, h: 3600000, m: 60000, s: 1000 };
    const expiresAt = new Date(Date.now() + parseInt(match[1]) * multipliers[match[2]]);

    await RefreshToken.create({
      token: hashedToken,
      userId,
      expiresAt,
    });

    return rawToken;
  }

  /**
   * Register a new user
   */
  static async register({ name, email, password }) {
    // Prevent registration with reserved admin email
    if (email.toLowerCase() === config.admin.email.toLowerCase()) {
      throw ApiError.forbidden('This email address is reserved and cannot be registered publicly');
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw ApiError.conflict('Email already registered');
    }

    const user = await User.create({ name, email, password });

    const accessToken = this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user._id);

    return {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
      accessToken,
      refreshToken,
    };
  }

  /**
   * Login with email and password
   */
  static async login({ email, password }) {
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const accessToken = this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user._id);

    return {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
      accessToken,
      refreshToken,
    };
  }

  /**
   * Refresh access token using refresh token (with rotation)
   */
  static async refreshAccessToken(rawRefreshToken) {
    const hashedToken = RefreshToken.hashToken(rawRefreshToken);

    const storedToken = await RefreshToken.findOne({ token: hashedToken });
    if (!storedToken) {
      throw ApiError.unauthorized('Invalid refresh token');
    }

    if (storedToken.expiresAt < new Date()) {
      await RefreshToken.deleteOne({ _id: storedToken._id });
      throw ApiError.unauthorized('Refresh token expired');
    }

    const user = await User.findById(storedToken.userId);
    if (!user) {
      await RefreshToken.deleteOne({ _id: storedToken._id });
      throw ApiError.unauthorized('User not found');
    }

    // Delete old refresh token (rotation)
    await RefreshToken.deleteOne({ _id: storedToken._id });

    // Generate new tokens
    const accessToken = this.generateAccessToken(user);
    const newRefreshToken = await this.generateRefreshToken(user._id);

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }

  /**
   * Logout - invalidate refresh token
   */
  static async logout(rawRefreshToken) {
    if (rawRefreshToken) {
      const hashedToken = RefreshToken.hashToken(rawRefreshToken);
      await RefreshToken.deleteOne({ token: hashedToken });
    }
  }

  /**
   * Get user profile
   */
  static async getProfile(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.notFound('User not found');
    }
    return user;
  }
}

module.exports = AuthService;
