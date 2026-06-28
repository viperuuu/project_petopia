const express = require('express');
const router = express.Router();
const { addOrderItems, getOrders, getMyOrders, updateOrderStatus, handleMidtransWebhook, updateFulfillmentStatus } = require('../controllers/orderController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').post(protect, addOrderItems).get(protect, getOrders);
router.route('/myorders').get(protect, getMyOrders);
router.route('/:id/deliver').put(protect, updateOrderStatus);
router.route('/webhook/midtrans').post(handleMidtransWebhook); // No auth for webhook
router.route('/:id/status').put(protect, updateFulfillmentStatus);

module.exports = router;
