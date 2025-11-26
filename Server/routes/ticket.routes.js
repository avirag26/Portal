const express = require('express');
const {
  getTickets,
  getTicket,
  createTicket,
  updateTicket,
  deleteTicket,
  addComment,
  assignTicket,
  rateTicket,
} = require('../controllers/ticket.controller');
const { protect } = require('../middleware/auth.middleware');
const multer = require('multer');
const { ticketStorage } = require('../config/cloudinary');

const router = express.Router();

const upload = multer({ 
  storage: ticketStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    // Accept images and documents
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images and documents are allowed!'));
    }
  },
});

// Multer error handler
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: `Upload error: ${err.message}`,
    });
  } else if (err) {
    return res.status(400).json({
      success: false,
      message: err.message || 'File upload failed',
    });
  }
  next();
};

// Re-route into note router
// const noteRouter = require('./note.routes');
// router.use('/:ticketId/notes', noteRouter);

router
  .route('/')
  .get(protect, getTickets)
  .post(protect, (req, res, next) => {
    upload.single('photo')(req, res, (err) => {
      if (err) {
        console.error('Multer error:', err);
        return res.status(400).json({
          success: false,
          message: err.message || 'File upload failed',
        });
      }
      next();
    });
  }, createTicket);

router
  .route('/:id')
  .get(protect, getTicket)
  .put(protect, updateTicket)
  .delete(protect, deleteTicket);

router.post('/:id/comment', protect, addComment);
router.put('/:id/assign', protect, assignTicket);
router.put('/:id/rate', protect, rateTicket);

module.exports = router;
