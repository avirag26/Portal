const express = require('express');
const DirectMessage = require('../models/DirectMessage');
const { protect } = require('../middleware/auth.middleware');
const asyncHandler = require('../middleware/async');

const router = express.Router();

// @desc    Get or create conversation with admin
// @route   GET /api/direct-messages/conversation
// @access  Private
router.get('/conversation', protect, asyncHandler(async (req, res) => {
  const userId = req.user.id;
  
  // Find conversation where user is a participant
  let conversation = await DirectMessage.findOne({
    participants: userId
  }).populate('participants', 'name email role');

  // If no conversation exists, create one
  if (!conversation) {
    // Find any admin
    const User = require('../models/User');
    const admin = await User.findOne({ role: 'admin' });
    
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'No admin available',
      });
    }

    conversation = await DirectMessage.create({
      participants: [userId, admin._id],
      messages: [],
    });

    conversation = await DirectMessage.findById(conversation._id)
      .populate('participants', 'name email role');
  }

  res.status(200).json({
    success: true,
    data: conversation,
  });
}));

// @desc    Get conversation by user ID (admin only)
// @route   GET /api/direct-messages/user/:userId
// @access  Private/Admin
router.get('/user/:userId', protect, asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Only admins can access this',
    });
  }

  let conversation = await DirectMessage.findOne({
    participants: req.params.userId
  }).populate('participants', 'name email role');

  // If no conversation exists, create one
  if (!conversation) {
    conversation = await DirectMessage.create({
      participants: [req.params.userId, req.user.id],
      messages: [],
    });

    conversation = await DirectMessage.findById(conversation._id)
      .populate('participants', 'name email role');
  }

  res.status(200).json({
    success: true,
    data: conversation,
  });
}));

// @desc    Get all conversations (admin only)
// @route   GET /api/direct-messages/all
// @access  Private/Admin
router.get('/all', protect, asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Only admins can access this',
    });
  }

  const conversations = await DirectMessage.find()
    .populate('participants', 'name email role')
    .sort({ lastMessage: -1 });

  res.status(200).json({
    success: true,
    data: conversations,
  });
}));

// @desc    Send message
// @route   POST /api/direct-messages/:conversationId/message
// @access  Private
router.post('/:conversationId/message', protect, asyncHandler(async (req, res) => {
  const conversation = await DirectMessage.findById(req.params.conversationId);

  if (!conversation) {
    return res.status(404).json({
      success: false,
      message: 'Conversation not found',
    });
  }

  // Check if user is participant
  if (!conversation.participants.includes(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized',
    });
  }

  const newMessage = {
    sender: req.user.id,
    message: req.body.message,
    fileUrl: req.body.fileUrl,
    fileName: req.body.fileName,
    fileType: req.body.fileType,
    fileSize: req.body.fileSize,
  };

  conversation.messages.push(newMessage);
  conversation.lastMessage = Date.now();
  
  // Increment unread count for the other participant
  if (req.user.role === 'admin') {
    conversation.unreadCount.user += 1;
  } else {
    conversation.unreadCount.admin += 1;
  }

  await conversation.save();

  const updatedConversation = await DirectMessage.findById(conversation._id)
    .populate('participants', 'name email role');

  // Create notification for recipient
  const Notification = require('../models/Notification');
  const recipientId = conversation.participants.find(
    p => p.toString() !== req.user.id
  );

  if (recipientId) {
    const notification = await Notification.create({
      recipient: recipientId,
      type: 'new_message',
      title: 'New Direct Message',
      message: `${req.user.name} sent you a message`,
      relatedUser: req.user.id, // Add sender ID for navigation
    });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      // Emit notification
      io.to(`user:${recipientId}`).emit('new_notification', notification);
      // Emit direct message event
      io.to(`dm:${recipientId}`).emit('new_direct_message', {
        conversationId: conversation._id,
        message: newMessage,
        sender: { _id: req.user.id, name: req.user.name, role: req.user.role },
      });
    }
  }

  res.status(200).json({
    success: true,
    data: updatedConversation,
  });
}));

// @desc    Mark messages as read
// @route   PUT /api/direct-messages/:conversationId/read
// @access  Private
router.put('/:conversationId/read', protect, asyncHandler(async (req, res) => {
  const conversation = await DirectMessage.findById(req.params.conversationId);

  if (!conversation) {
    return res.status(404).json({
      success: false,
      message: 'Conversation not found',
    });
  }

  // Reset unread count
  if (req.user.role === 'admin') {
    conversation.unreadCount.admin = 0;
  } else {
    conversation.unreadCount.user = 0;
  }

  // Mark messages as read
  conversation.messages.forEach(msg => {
    if (msg.sender.toString() !== req.user.id) {
      msg.isRead = true;
    }
  });

  await conversation.save();

  res.status(200).json({
    success: true,
    data: conversation,
  });
}));

module.exports = router;
