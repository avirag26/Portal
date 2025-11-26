const Ticket = require('../models/Ticket');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all tickets
// @route   GET /api/tickets
// @access  Private
exports.getTickets = asyncHandler(async (req, res, next) => {
  // If user is admin, get all tickets, else get user's tickets
  if (req.user.role === 'admin') {
    const tickets = await Ticket.find().populate('createdBy', 'name email');
    return res.status(200).json({
      success: true,
      count: tickets.length,
      data: tickets,
    });
  } else {
    const tickets = await Ticket.find({ createdBy: req.user.id });
    return res.status(200).json({
      success: true,
      count: tickets.length,
      data: tickets,
    });
  }
});

// @desc    Get single ticket
// @route   GET /api/tickets/:id
// @access  Private
exports.getTicket = asyncHandler(async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.id).populate(
    'createdBy',
    'name email'
  );

  if (!ticket) {
    return next(
      new ErrorResponse(`No ticket with the id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is ticket owner or admin
  if (
    ticket.createdBy._id.toString() !== req.user.id &&
    req.user.role !== 'admin'
  ) {
    return next(
      new ErrorResponse(
        `User ${req.user.id} is not authorized to access this ticket`,
        401
      )
    );
  }

  res.status(200).json({
    success: true,
    data: ticket,
  });
});

// @desc    Create new ticket
// @route   POST /api/tickets
// @access  Private
exports.createTicket = asyncHandler(async (req, res, next) => {
  console.log('Creating ticket with body:', req.body);
  console.log('File:', req.file ? 'Yes' : 'No');
  
  // Add user to req.body
  req.body.createdBy = req.user.id;

  if (req.file) {
    console.log('File details:', { path: req.file.path, filename: req.file.filename });
    // Check if using Cloudinary or local storage
    if (req.file.path && req.file.path.includes('cloudinary')) {
      req.body.photoUrl = req.file.path; // Cloudinary URL
    } else {
      req.body.photoUrl = `/uploads/${req.file.filename}`; // Local URL
    }
  }

  let ticket;
  try {
    ticket = await Ticket.create(req.body);
    console.log('Ticket created successfully:', ticket._id);
  } catch (error) {
    console.error('Error creating ticket:', error.message);
    console.error('Validation errors:', error.errors);
    return res.status(400).json({
      success: false,
      message: error.message,
      errors: error.errors,
    });
  }
  const populatedTicket = await Ticket.findById(ticket._id).populate('createdBy', 'name email');

  // Notify all admins about new ticket
  const User = require('../models/User');
  const Notification = require('../models/Notification');
  const admins = await User.find({ role: 'admin' });
  
  const io = req.app.get('io');
  for (const admin of admins) {
    const notification = await Notification.create({
      recipient: admin._id,
      type: 'new_ticket',
      title: 'New Ticket Created',
      message: `${req.user.name} created a new ticket: ${ticket.title}`,
      ticketId: ticket._id,
    });

    if (io) {
      io.to(`user:${admin._id}`).emit('new_notification', notification);
    }
  }

  res.status(201).json({
    success: true,
    data: populatedTicket,
  });
});

// @desc    Update ticket
// @route   PUT /api/tickets/:id
// @access  Private
exports.updateTicket = asyncHandler(async (req, res, next) => {
  let ticket = await Ticket.findById(req.params.id).populate('createdBy', 'name email');

  if (!ticket) {
    return next(
      new ErrorResponse(`No ticket with the id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is ticket owner or admin
  if (
    ticket.createdBy._id.toString() !== req.user.id &&
    req.user.role !== 'admin'
  ) {
    return next(
      new ErrorResponse(
        `User ${req.user.id} is not authorized to update this ticket`,
        401
      )
    );
  }

  const oldStatus = ticket.status;
  ticket = await Ticket.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('createdBy', 'name email');

  // If status changed and admin updated it, notify ticket creator
  if (req.body.status && oldStatus !== req.body.status && req.user.role === 'admin') {
    const Notification = require('../models/Notification');
    const notification = await Notification.create({
      recipient: ticket.createdBy._id,
      type: 'ticket_status',
      title: 'Ticket Status Updated',
      message: `Your ticket "${ticket.title}" status changed to ${req.body.status}`,
      ticketId: ticket._id,
    });

    // Emit socket event if io is available
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${ticket.createdBy._id}`).emit('new_notification', notification);
      io.to(`ticket:${ticket._id}`).emit('ticket_updated', ticket);
    }
  }

  res.status(200).json({
    success: true,
    data: ticket,
  });
});

// @desc    Delete ticket
// @route   DELETE /api/tickets/:id
// @access  Private
exports.deleteTicket = asyncHandler(async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    return next(
      new ErrorResponse(`No ticket with the id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is ticket owner or admin
  if (
    ticket.createdBy.toString() !== req.user.id &&
    req.user.role !== 'admin'
  ) {
    return next(
      new ErrorResponse(
        `User ${req.user.id} is not authorized to delete this ticket`,
        401
      )
    );
  }

  await ticket.remove();

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Add comment to ticket (Admin only)
// @route   POST /api/tickets/:id/comment
// @access  Private/Admin
exports.addComment = asyncHandler(async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    return next(
      new ErrorResponse(`No ticket with the id of ${req.params.id}`, 404)
    );
  }

  // Only admin can add comments
  if (req.user.role !== 'admin') {
    return next(
      new ErrorResponse('Only admins can add comments to tickets', 403)
    );
  }

  const comment = {
    comment: req.body.comment,
    addedBy: req.user.id,
    addedAt: Date.now(),
  };

  ticket.adminComments.push(comment);
  await ticket.save();

  res.status(200).json({
    success: true,
    data: ticket,
  });
});

// @desc    Assign ticket to admin
// @route   PUT /api/tickets/:id/assign
// @access  Private/Admin
exports.assignTicket = asyncHandler(async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.id).populate('createdBy', 'name email');

  if (!ticket) {
    return next(
      new ErrorResponse(`No ticket with the id of ${req.params.id}`, 404)
    );
  }

  // Only admin can assign tickets
  if (req.user.role !== 'admin') {
    return next(
      new ErrorResponse('Only admins can assign tickets', 403)
    );
  }

  ticket.assignedTo = req.body.assignedTo || req.user.id;
  await ticket.save();

  // Notify assigned admin
  const Notification = require('../models/Notification');
  const notification = await Notification.create({
    recipient: ticket.assignedTo,
    type: 'ticket_assigned',
    title: 'Ticket Assigned to You',
    message: `You have been assigned ticket: ${ticket.title}`,
    ticketId: ticket._id,
  });

  const io = req.app.get('io');
  if (io) {
    io.to(`user:${ticket.assignedTo}`).emit('new_notification', notification);
  }

  res.status(200).json({
    success: true,
    data: ticket,
  });
});

// @desc    Rate ticket
// @route   PUT /api/tickets/:id/rate
// @access  Private
exports.rateTicket = asyncHandler(async (req, res, next) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    return next(
      new ErrorResponse(`No ticket with the id of ${req.params.id}`, 404)
    );
  }

  // Only ticket creator can rate
  if (ticket.createdBy.toString() !== req.user.id) {
    return next(
      new ErrorResponse('Only ticket creator can rate the ticket', 403)
    );
  }

  // Only resolved tickets can be rated
  if (ticket.status !== 'resolved') {
    return next(
      new ErrorResponse('Only resolved tickets can be rated', 400)
    );
  }

  ticket.rating = req.body.rating;
  ticket.feedback = req.body.feedback;
  await ticket.save();

  res.status(200).json({
    success: true,
    data: ticket,
  });
});
