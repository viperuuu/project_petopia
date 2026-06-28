const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard
// @access  Private (Admin / Seller)
const getDashboardStats = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const userId = req.user._id;

    let totalRevenue = 0;
    let totalOrders = 0;
    let totalCustomers = 0;
    let totalProducts = 0;
    let recentOrders = [];

    if (isAdmin) {
      // 1. Total Orders (Paid / Completed) for revenue
      const paidOrders = await Order.find({ isPaid: true });
      totalRevenue = paidOrders.reduce((sum, order) => sum + order.totalPrice, 0);

      // 2. Total Orders (All)
      totalOrders = await Order.countDocuments();

      // 3. Total Customers
      totalCustomers = await User.countDocuments({ role: 'CUSTOMER' });

      // 4. Total Products
      totalProducts = await Product.countDocuments();

      // 5. Recent Orders (limit 5)
      recentOrders = await Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(5);

    } else {
      // If Seller, only get stats related to their products
      const allOrders = await Order.find()
        .populate('user', 'name email')
        .populate({
          path: 'orderItems.product',
          select: 'price user'
        });

      let sellerOrders = [];

      allOrders.forEach(order => {
        let hasSellerProduct = false;
        let orderSellerRevenue = 0;

        order.orderItems.forEach(item => {
          if (item.product && item.product.user && item.product.user.toString() === userId.toString()) {
            hasSellerProduct = true;
            orderSellerRevenue += (item.qty * item.product.price);
          }
        });

        if (hasSellerProduct) {
          sellerOrders.push(order);
          if (order.isPaid) {
            totalRevenue += orderSellerRevenue;
          }
        }
      });

      totalOrders = sellerOrders.length;

      // Customers (unique buyers of seller's products)
      const uniqueCustomers = new Set();
      sellerOrders.forEach(order => {
        if (order.user) uniqueCustomers.add(order.user._id.toString());
      });
      totalCustomers = uniqueCustomers.size;

      // Total Products for seller
      totalProducts = await Product.countDocuments({ user: userId });

      // Recent Orders for seller (sort by createdAt and take top 5)
      sellerOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      recentOrders = sellerOrders.slice(0, 5);
    }

    res.json({
      totalRevenue,
      totalOrders,
      totalCustomers,
      totalProducts,
      recentOrders
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats
};
