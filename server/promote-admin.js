const mongoose = require('mongoose');
const User = require('./src/models/User.model');
const dotenv = require('dotenv');

dotenv.config();

/**
 * Script to promote a user to Global Admin.
 * Usage: node promote-admin.js <email>
 */

const email = process.argv[2];

if (!email) {
  console.error('Please provide an email address: node promote-admin.js example@email.com');
  process.exit(1);
}

const promote = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { $set: { role: 'admin' } },
      { new: true }
    );

    if (!user) {
      console.error(`User with email ${email} not found.`);
    } else {
      console.log(`Successfully promoted ${user.name} (${user.email}) to Global Admin.`);
    }

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error promoting user:', error);
    process.exit(1);
  }
};

promote();
