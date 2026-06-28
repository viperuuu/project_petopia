const express = require('express');
const router = express.Router();
const { getPromos, createPromo, deletePromo, updatePromo } = require('../controllers/promoController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/').get(getPromos).post(protect, admin, createPromo);
router.route('/:id').delete(protect, admin, deletePromo).put(protect, admin, updatePromo);

module.exports = router;
