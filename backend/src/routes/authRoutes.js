const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUsers, applySeller, getSellerRequests, updateSellerStatus, getUserProfile, updateUserProfile, getStoreProfile } = require('../controllers/authController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.route('/').get(protect, admin, getUsers);
router.route('/profile').get(protect, getUserProfile).put(protect, updateUserProfile);

// Store profile (Public)
router.get('/store/:id', getStoreProfile);

// Seller application routes
router.post('/apply-seller', protect, applySeller);
router.get('/seller-requests', protect, admin, getSellerRequests);
router.put('/:id/seller-status', protect, admin, updateSellerStatus);

module.exports = router;
