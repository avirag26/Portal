const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = asyncHandler(async (req, res, next) => {
  res.status(200).json(res.advancedResults);
});

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  res.status(200).json({
    success: true,
    data: user,
  });
});

// @desc    Create user
// @route   POST /api/users
// @access  Private/Admin
exports.createUser = asyncHandler(async (req, res, next) => {
  const user = await User.create(req.body);

  res.status(201).json({
    success: true,
    data: user,
  });
});

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
exports.updateUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: user,
  });
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = asyncHandler(async (req, res, next) => {
  await User.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Block/Unblock user
// @route   PUT /api/users/:id/block
// @access  Private/Admin
exports.toggleBlockUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new ErrorResponse(`User not found with id of ${req.params.id}`, 404));
  }

  // Prevent blocking admin users
  if (user.role === 'admin') {
    return next(new ErrorResponse('Cannot block admin users', 400));
  }

  user.isBlocked = !user.isBlocked;
  await user.save();

  res.status(200).json({
    success: true,
    data: user,
  });
});

// @desc    Block user (Admin only)
// @route   PUT /api/users/:id/block
// @access  Private/Admin
exports.blockUser = asyncHandler(async (req, res, next) => {
  // Only admin can block users
  if (req.user.role !== 'admin') {
    return next(
      new ErrorResponse('Only admins can block users', 403)
    );
  }

  const user = await User.findById(req.params.id);

  if (!user) {
    return next(
      new ErrorResponse(`No user with the id of ${req.params.id}`, 404)
    );
  }

  // Cannot block yourself
  if (user._id.toString() === req.user.id) {
    return next(
      new ErrorResponse('You cannot block yourself', 400)
    );
  }

  user.isBlocked = true;
  await user.save();

  res.status(200).json({
    success: true,
    data: user,
  });
});

// @desc    Unblock user (Admin only)
// @route   PUT /api/users/:id/unblock
// @access  Private/Admin
exports.unblockUser = asyncHandler(async (req, res, next) => {
  // Only admin can unblock users
  if (req.user.role !== 'admin') {
    return next(
      new ErrorResponse('Only admins can unblock users', 403)
    );
  }

  const user = await User.findById(req.params.id);

  if (!user) {
    return next(
      new ErrorResponse(`No user with the id of ${req.params.id}`, 404)
    );
  }

  user.isBlocked = false;
  await user.save();

  res.status(200).json({
    success: true,
    data: user,
  });
});
