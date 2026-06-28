const express = require('express');
const router = express.Router();
const { getProducts, createProduct, deleteProduct, updateProduct } = require('../controllers/productController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').get(getProducts).post(protect, createProduct);
router.route('/:id').delete(protect, deleteProduct).put(protect, updateProduct);

module.exports = router;
