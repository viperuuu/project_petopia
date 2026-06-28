const ChatRoom = require('../models/ChatRoom');
const Message = require('../models/Message');
const Product = require('../models/Product');
const Order = require('../models/Order');

// Get or Create Room for a product
const getOrCreateProductRoom = async (req, res) => {
  try {
    const { productId } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const buyerId = req.user._id;
    const sellerId = product.user;

    if (buyerId.toString() === sellerId.toString()) {
      return res.status(400).json({ message: 'Cannot chat with yourself' });
    }

    let room = await ChatRoom.findOne({
      buyer: buyerId,
      seller: sellerId,
      product: productId,
    });

    if (!room) {
      room = await ChatRoom.create({
        buyer: buyerId,
        seller: sellerId,
        product: productId,
      });
    }

    res.status(200).json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get or Create Room for an order
const getOrCreateOrderRoom = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId).populate('orderItems.product');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.orderItems.length === 0) return res.status(400).json({ message: 'Order has no items' });
    
    let product;
    if (order.orderItems[0].product && order.orderItems[0].product._id) {
        product = await Product.findById(order.orderItems[0].product._id);
    } else {
        product = await Product.findById(order.orderItems[0].product);
    }
    
    if(!product) return res.status(404).json({ message: 'Product not found' });

    const buyerId = order.user;
    const sellerId = product.user;

    let room = await ChatRoom.findOne({
      order: orderId,
    });

    if (!room) {
      room = await ChatRoom.create({
        order: orderId,
        buyer: buyerId,
        seller: sellerId,
      });
    }

    res.status(200).json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all rooms for user
const getUserRooms = async (req, res) => {
  try {
    const userId = req.user._id;
    const rooms = await ChatRoom.find({
      $or: [{ buyer: userId }, { seller: userId }]
    })
    .populate('buyer', 'name email')
    .populate('seller', 'name email')
    .populate('product', 'name image')
    .populate('order', '_id')
    .sort('-updatedAt');

    res.status(200).json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get messages for a room
const getRoomMessages = async (req, res) => {
  try {
    const { roomId } = req.params;
    const messages = await Message.find({ chatRoom: roomId })
      .populate('sender', 'name')
      .sort('createdAt');
      
    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get total unread count for a user
const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user._id;
    // Find rooms where user is buyer or seller
    const rooms = await ChatRoom.find({
      $or: [{ buyer: userId }, { seller: userId }]
    }).select('_id');
    const roomIds = rooms.map(r => r._id);
    
    // Count unread messages not sent by the user
    const unreadCount = await Message.countDocuments({
      chatRoom: { $in: roomIds },
      sender: { $ne: userId },
      isRead: false
    });
    
    res.status(200).json({ count: unreadCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const Pusher = require('pusher');

const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID,
  key: process.env.PUSHER_KEY,
  secret: process.env.PUSHER_SECRET,
  cluster: process.env.PUSHER_CLUSTER,
  useTLS: true
});

// Mark room messages as read
const markRoomAsRead = async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.user._id;
    
    await Message.updateMany(
      { chatRoom: roomId, sender: { $ne: userId }, isRead: false },
      { $set: { isRead: true } }
    );
    
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { roomId, content } = req.body;
    const senderId = req.user._id;

    const newMessage = new Message({
      chatRoom: roomId,
      sender: senderId,
      content,
    });
    await newMessage.save();

    await newMessage.populate('sender', 'name');

    // Trigger Pusher event
    await pusher.trigger(`chat-${roomId}`, 'receive_message', newMessage);

    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getOrCreateProductRoom,
  getOrCreateOrderRoom,
  getUserRooms,
  getRoomMessages,
  getUnreadCount,
  markRoomAsRead,
  sendMessage,
};
