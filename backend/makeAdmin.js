require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const makeAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to DB');
    
    // Update any user that has 'ADMIN,' or similar typos, or specifically the user's email
    const user = await User.findOneAndUpdate(
      { email: 'icamrz21@gmail.com' }, 
      { role: 'ADMIN' }, 
      { new: true }
    );
    
    if (user) {
      console.log('Success! User role updated to:', user.role);
    } else {
      console.log('User not found.');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

makeAdmin();
