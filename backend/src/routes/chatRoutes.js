const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
  getOrCreateProductRoom,
  getOrCreateOrderRoom,
  getUserRooms,
  getRoomMessages,
  getUnreadCount,
  markRoomAsRead,
  sendMessage,
} = require('../controllers/chatController');

router.post('/product', protect, getOrCreateProductRoom);
router.post('/order', protect, getOrCreateOrderRoom);
router.post('/message', protect, sendMessage);
router.get('/rooms', protect, getUserRooms);
router.get('/unread', protect, getUnreadCount);
router.get('/:roomId/messages', protect, getRoomMessages);
router.put('/:roomId/read', protect, markRoomAsRead);

module.exports = router;
