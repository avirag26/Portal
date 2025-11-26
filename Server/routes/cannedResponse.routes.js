const express = require('express');
const CannedResponse = require('../models/CannedResponse');
const { protect, authorize } = require('../middleware/auth.middleware');
const asyncHandler = require('../middleware/async');

const router = express.Router();

// @desc    Get all canned responses
// @route   GET /api/canned-responses
// @access  Private/Admin
router.get('/', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const responses = await CannedResponse.find()
    .sort({ usageCount: -1, createdAt: -1 });

  res.status(200).json({
    success: true,
    data: responses,
  });
}));

// @desc    Create canned response
// @route   POST /api/canned-responses
// @access  Private/Admin
router.post('/', protect, authorize('admin'), asyncHandler(async (req, res) => {
  req.body.createdBy = req.user.id;
  
  const response = await CannedResponse.create(req.body);

  res.status(201).json({
    success: true,
    data: response,
  });
}));

// @desc    Update canned response
// @route   PUT /api/canned-responses/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const response = await CannedResponse.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!response) {
    return res.status(404).json({
      success: false,
      message: 'Canned response not found',
    });
  }

  res.status(200).json({
    success: true,
    data: response,
  });
}));

// @desc    Delete canned response
// @route   DELETE /api/canned-responses/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const response = await CannedResponse.findById(req.params.id);

  if (!response) {
    return res.status(404).json({
      success: false,
      message: 'Canned response not found',
    });
  }

  await response.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Canned response deleted',
  });
}));

// @desc    Increment usage count
// @route   PUT /api/canned-responses/:id/use
// @access  Private/Admin
router.put('/:id/use', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const response = await CannedResponse.findByIdAndUpdate(
    req.params.id,
    { $inc: { usageCount: 1 } },
    { new: true }
  );

  res.status(200).json({
    success: true,
    data: response,
  });
}));

module.exports = router;
