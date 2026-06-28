const Order = require('../models/Order');
const midtransClient = require('midtrans-client');

// Create Core API / Snap instance (with your Server Key)
let snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});
// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res) => {
  try {
    const {
      orderItems,
      shippingMethod,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      totalPrice,
    } = req.body;

    if (orderItems && orderItems.length === 0) {
      res.status(400).json({ message: 'No order items' });
      return;
    } else {
      const order = new Order({
        orderItems,
        user: req.user._id,
        shippingMethod,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        shippingPrice,
        totalPrice,
        orderStatus: 'pending',
      });

      const createdOrder = await order.save();

      let snapToken = null;
      let transactionId = null;

      if (paymentMethod !== 'WhatsApp') {
        // Create Midtrans Transaction
        let parameter = {
          transaction_details: {
            order_id: createdOrder._id.toString(),
            gross_amount: Math.round(totalPrice),
          },
          credit_card: {
            secure: true,
          },
          customer_details: {
            first_name: req.user.name,
            email: req.user.email,
          },
        };

        const transaction = await snap.createTransaction(parameter);
        transactionId = transaction.transaction_id;
        snapToken = transaction.token;
        
        createdOrder.midtransTransactionId = transactionId;
        createdOrder.snapToken = snapToken;
        await createdOrder.save();
      }

      res.status(201).json({
        ...createdOrder._doc,
        snapToken: snapToken,
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res) => {
  try {
    let orders = await Order.find({})
      .populate('user', 'id name email')
      .populate({
        path: 'orderItems.product',
        select: 'name user', // We just need to know who the seller is
      });

    if (req.user.role !== 'admin') {
      // Filter out orders that have items sold by this user
      orders = orders.filter((order) => {
        // Does this order contain at least one product sold by the logged in user?
        return order.orderItems.some(
          (item) => item.product && item.product.user && item.product.user.toString() === req.user._id.toString()
        );
      });
    }

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('orderItems.product', 'name image price')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status to delivered/received
// @route   PUT /api/orders/:id/deliver
// @access  Private
const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('orderItems.product');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check permissions
    let canUpdate = false;
    if (order.shippingMethod === 'pickup') {
      // For pickup, seller updates status
      const hasSellerProduct = order.orderItems.some(
        (item) => item.product && item.product.user && item.product.user.toString() === req.user._id.toString()
      );
      if (req.user.role === 'admin' || hasSellerProduct) {
        canUpdate = true;
      }
    } else {
      // For delivery, buyer updates status
      if (order.user.toString() === req.user._id.toString()) {
        canUpdate = true;
      }
    }

    if (canUpdate) {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(401).json({ message: 'Not authorized to update this order' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Handle Midtrans Webhook Notification
// @route   POST /api/orders/webhook/midtrans
// @access  Public
const handleMidtransWebhook = async (req, res) => {
  try {
    const notificationJson = req.body;
    
    // Process notification
    const statusResponse = await snap.transaction.notification(notificationJson);
    
    const orderId = statusResponse.order_id;
    const transactionStatus = statusResponse.transaction_status;
    const fraudStatus = statusResponse.fraud_status;

    console.log(`Transaction notification received. Order ID: ${orderId}. Transaction status: ${transactionStatus}. Fraud status: ${fraudStatus}`);

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (transactionStatus === 'capture') {
      if (fraudStatus === 'accept') {
        order.isPaid = true;
        order.paidAt = Date.now();
        order.orderStatus = 'paid';
      }
    } else if (transactionStatus === 'settlement') {
      order.isPaid = true;
      order.paidAt = Date.now();
      order.orderStatus = 'paid';
    } else if (transactionStatus === 'cancel' || transactionStatus === 'deny' || transactionStatus === 'expire') {
      order.isPaid = false;
    }

    await order.save();
    res.status(200).json({ status: 'OK' });
  } catch (error) {
    console.error('Error handling midtrans webhook:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status by seller (ready_to_pickup, shipped)
// @route   PUT /api/orders/:id/status
// @access  Private
const updateFulfillmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id).populate('orderItems.product');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check permissions - Seller or Admin can update
    const hasSellerProduct = order.orderItems.some(
      (item) => item.product && item.product.user && item.product.user.toString() === req.user._id.toString()
    );

    if (req.user.role === 'admin' || hasSellerProduct) {
      order.orderStatus = status; // e.g. 'ready_to_pickup', 'shipped'
      if (status === 'completed') {
        order.isDelivered = true;
        order.deliveredAt = Date.now();
      }
      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(401).json({ message: 'Not authorized to update this order' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addOrderItems,
  getOrders,
  getMyOrders,
  updateOrderStatus,
  handleMidtransWebhook,
  updateFulfillmentStatus,
};
