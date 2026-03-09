const User = require('../models/User.model');
const config = require('../config');
const logger = require('../utils/logger.util');

/**
 * Seed static admin account if it doesn't exist
 */
const seedAdmin = async () => {
  try {
    const { email, password, name } = config.admin;
    
    const existingAdmin = await User.findOne({ email: email.toLowerCase() });
    
    if (existingAdmin) {
      // Ensure existing admin has the correct role
      if (existingAdmin.role !== 'admin') {
        existingAdmin.role = 'admin';
        await existingAdmin.save();
        logger.info(`Updated existing user ${email} to Global Admin role.`);
      } else {
        logger.info(`Static Admin account (${email}) already exists.`);
      }
      return;
    }

    await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: 'admin',
    });

    logger.info(`Static Admin account created: ${email}`);
  } catch (error) {
    logger.error('Error seeding admin account:', error);
  }
};

module.exports = seedAdmin;
