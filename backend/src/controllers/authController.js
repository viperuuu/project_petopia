const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/users/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, username, email, password, phone, address } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      name,
      username,
      email,
      password,
      phone,
      address,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        sellerStatus: user.sellerStatus,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user email
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        sellerStatus: user.sellerStatus,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users (customers)
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Apply to be a seller
// @route   POST /api/users/apply-seller
// @access  Private
const applySeller = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.storeName = req.body.storeName || user.storeName;
    user.storeLogo = req.body.storeLogo || user.storeLogo;
    user.storeDescription = req.body.storeDescription || user.storeDescription;
    user.address = req.body.storeAddress || user.address;
    user.phone = req.body.phoneNumber || user.phone;
    user.whatsappLink = req.body.whatsappLink || user.whatsappLink;
    user.sellerStatus = 'PENDING';

    await user.save();
    res.json({ message: 'Application submitted successfully', sellerStatus: user.sellerStatus });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get pending seller requests
// @route   GET /api/users/seller-requests
// @access  Private/Admin
const getSellerRequests = async (req, res) => {
  try {
    const requests = await User.find({ sellerStatus: 'PENDING' }).select('-password');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve or reject seller application
// @route   PUT /api/users/:id/seller-status
// @access  Private/Admin
const updateSellerStatus = async (req, res) => {
  try {
    const { status } = req.body; // 'APPROVED' or 'REJECTED'
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.sellerStatus = status;
    await user.save();

    // MOCK EMAIL NOTIFICATION
    console.log(`\n================= EMAIL NOTIFICATION =================`);
    console.log(`To: ${user.email}`);
    console.log(`Subject: Your Seller Application is ${status}`);
    console.log(`Hi ${user.name},\nYour application to open the store "${user.storeName}" has been ${status} by the admin.`);
    console.log(`======================================================\n`);

    res.json({ message: `Seller application ${status}`, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get public store profile by ID
// @route   GET /api/users/store/:id
// @access  Public
const getStoreProfile = async (req, res) => {
  try {
    const store = await User.findById(req.params.id).select('storeName storeDescription storeLogo address phone whatsappLink role sellerStatus name');
    
    if (store && (store.sellerStatus === 'APPROVED' || store.role === 'ADMIN')) {
      res.json(store);
    } else {
      res.status(404).json({ message: 'Store not found or not approved' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name !== undefined ? req.body.name : user.name;
      user.email = req.body.email !== undefined ? req.body.email : user.email;
      user.phone = req.body.phone !== undefined ? req.body.phone : user.phone;
      user.address = req.body.address !== undefined ? req.body.address : user.address;
      
      // Store specific details
      user.storeName = req.body.storeName !== undefined ? req.body.storeName : user.storeName;
      user.storeDescription = req.body.storeDescription !== undefined ? req.body.storeDescription : user.storeDescription;
      user.storeLogo = req.body.storeLogo !== undefined ? req.body.storeLogo : user.storeLogo;
      user.whatsappLink = req.body.whatsappLink !== undefined ? req.body.whatsappLink : user.whatsappLink;

      if (req.body.password) {
        user.password = req.body.password;
      }
      
      console.log('Updating user profile for:', user.email);
      console.log('New data:', { storeName: user.storeName, phone: user.phone });

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        username: updatedUser.username,
        email: updatedUser.email,
        role: updatedUser.role,
        sellerStatus: updatedUser.sellerStatus,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUsers,
  applySeller,
  getSellerRequests,
  updateSellerStatus,
  getUserProfile,
  updateUserProfile,
  getStoreProfile,
};
