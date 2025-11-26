const express = require('express');
const Message = require('../models/Message');
const { protect } = require('../middleware/auth.middleware');
const asyncHandler = require('../middleware/async');

const router = express.Router();

// @desc    Get messages for a ticket
// @route   GET /api/messages/:ticketId
// @access  Private
router.get('/:ticketId', protect, asyncHandler(async (req, res) => {
  const messages = await Message.find({ ticketId: req.params.ticketId })
    .populate('sender', 'name role')
    .sort({ createdAt: 1 });

  res.status(200).json({
    success: true,
    data: messages,
  });
}));

// @desc    Mark messages as read
// @route   PUT /api/messages/:ticketId/read
// @access  Private
router.put('/:ticketId/read', protect, asyncHandler(async (req, res) => {
  await Message.updateMany(
    { ticketId: req.params.ticketId, sender: { $ne: req.user.id }, isRead: false },
    { isRead: true }
  );

  // Reset unread count on ticket
  const Ticket = require('../models/Ticket');
  await Ticket.findByIdAndUpdate(req.params.ticketId, { unreadMessages: 0 });

  res.status(200).json({
    success: true,
    message: 'Messages marked as read',
  });
}));

// @desc    Upload file for chat
// @route   POST /api/messages/upload
// @access  Private
const multer = require('multer');
const { chatStorage } = require('../config/cloudinary');

const upload = multer({ 
  storage: chatStorage,
  limits: { 
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    console.log('🔍 Checking file:', file.originalname, file.mimetype);
    // Accept all file types for now
    cb(null, true);
  }
});

// Error handling middleware for multer
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    console.log('❌ Multer error:', err.message);
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 10MB',
      });
    }
    return res.status(400).json({
      success: false,
      message: `Upload error: ${err.message}`,
    });
  } else if (err) {
    console.log('❌ Upload error:', err);
    return res.status(500).json({
      success: false,
      message: 'Error uploading file',
    });
  }
  next();
};

router.post('/upload', protect, (req, res, next) => {
  console.log('📎 File upload request received');
  console.log('Headers:', req.headers['content-type']);
  
  upload.single('file')(req, res, (err) => {
    if (err) {
      return handleMulterError(err, req, res, next);
    }
    next();
  });
}, asyncHandler(async (req, res) => {
  if (!req.file) {
    console.log('❌ No file in request');
    console.log('Request body:', req.body);
    return res.status(400).json({
      success: false,
      message: 'No file uploaded',
    });
  }

  console.log('✅ File received:', {
    originalname: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size,
    path: req.file.path
  });

  // Determine file URL based on storage type
  let fileUrl;
  if (req.file.path && req.file.path.includes('cloudinary')) {
    fileUrl = req.file.path; // Cloudinary URL
    console.log('☁️ Using Cloudinary URL:', fileUrl);
  } else {
    fileUrl = `/uploads/chat/${req.file.filename}`; // Local URL
    console.log('💾 Using local URL:', fileUrl);
  }

  const response = {
    success: true,
    data: {
      fileUrl: fileUrl,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
    },
  };

  console.log('📤 Sending response:', response);
  res.status(200).json(response);
}));

module.exports = router;
