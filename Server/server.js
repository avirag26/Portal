const express = require('express');
const dotenv = require('dotenv');
const morgan = require('morgan');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const http = require('http');
const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');

const errorHandler = require('./middleware/error.middleware');
const Message = require('./models/Message');
const Notification = require('./models/Notification');
const User = require('./models/User');

// Load env vars
dotenv.config({ path: path.join(__dirname, '.env') });

// Connect to MongoDB
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

connectDB();

// Route files
const auth = require('./routes/auth.routes');
const users = require('./routes/user.routes');
const tickets = require('./routes/ticket.routes');
const messages = require('./routes/message.routes');
const notifications = require('./routes/notification.routes');
const cannedResponses = require('./routes/cannedResponse.routes');
const directMessages = require('./routes/directMessage.routes');

const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
app.use(cors());

// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount routers
app.use('/api/auth', auth);
app.use('/api/users', users);
app.use('/api/tickets', tickets);
app.use('/api/messages', messages);
app.use('/api/notifications', notifications);
app.use('/api/canned-responses', cannedResponses);
app.use('/api/direct-messages', directMessages);

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Create HTTP server and Socket.IO
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Socket.IO authentication middleware
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user || user.isBlocked) {
      return next(new Error('Authentication error'));
    }

    socket.userId = user._id.toString();
    socket.userRole = user.role;
    socket.userName = user.name;
    next();
  } catch (err) {
    next(new Error('Authentication error'));
  }
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.userName} (${socket.userRole})`);

  // Join user's personal room
  socket.join(`user:${socket.userId}`);

  // Join admin room if user is admin
  if (socket.userRole === 'admin') {
    socket.join('admins');
  }

  // Join direct message room
  socket.join(`dm:${socket.userId}`);

  // Join ticket room
  socket.on('join_ticket', (ticketId) => {
    socket.join(`ticket:${ticketId}`);
    console.log(`${socket.userName} joined ticket room: ${ticketId}`);
  });

  // Leave ticket room
  socket.on('leave_ticket', (ticketId) => {
    socket.leave(`ticket:${ticketId}`);
    console.log(`${socket.userName} left ticket room: ${ticketId}`);
  });

  // Send message
  socket.on('send_message', async (data) => {
    try {
      const { ticketId, message, fileUrl, fileName, fileType, fileSize } = data;

      // Save message to database
      const newMessage = await Message.create({
        ticketId,
        sender: socket.userId,
        senderRole: socket.userRole,
        message: message || '',
        fileUrl,
        fileName,
        fileType,
        fileSize,
      });

      const populatedMessage = await Message.findById(newMessage._id).populate('sender', 'name role');

      // Update ticket last activity and unread count
      const Ticket = require('./models/Ticket');
      const ticket = await Ticket.findById(ticketId).populate('createdBy');
      
      if (ticket) {
        ticket.lastActivity = Date.now();
        if (socket.userRole === 'admin') {
          // Admin sent, increment user's unread
          ticket.unreadMessages = (ticket.unreadMessages || 0) + 1;
        }
        await ticket.save();

        // Emit to ticket room
        io.to(`ticket:${ticketId}`).emit('new_message', populatedMessage);

        let recipientId;
        let notificationTitle;
        let notificationMessage;

        if (socket.userRole === 'admin') {
          // Admin sent message, notify ticket creator
          recipientId = ticket.createdBy._id;
          notificationTitle = 'New message from Admin';
          notificationMessage = fileUrl 
            ? `Admin sent a file on ticket: ${ticket.title}`
            : `Admin replied to your ticket: ${ticket.title}`;
        } else {
          // User sent message, notify all admins
          const admins = await User.find({ role: 'admin' });
          for (const admin of admins) {
            const notification = await Notification.create({
              recipient: admin._id,
              type: 'new_message',
              title: 'New message from User',
              message: fileUrl
                ? `${socket.userName} sent a file on ticket: ${ticket.title}`
                : `${socket.userName} sent a message on ticket: ${ticket.title}`,
              ticketId,
            });
            io.to(`user:${admin._id}`).emit('new_notification', notification);
          }
          return;
        }

        const notification = await Notification.create({
          recipient: recipientId,
          type: 'new_message',
          title: notificationTitle,
          message: notificationMessage,
          ticketId,
        });

        io.to(`user:${recipientId}`).emit('new_notification', notification);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      socket.emit('message_error', { error: 'Failed to send message' });
    }
  });

  // Mark messages as read
  socket.on('mark_messages_read', async (ticketId) => {
    try {
      await Message.updateMany(
        { ticketId, sender: { $ne: socket.userId }, isRead: false },
        { isRead: true }
      );
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  });

  // Typing indicator
  socket.on('typing', (data) => {
    socket.to(`ticket:${data.ticketId}`).emit('user_typing', {
      userName: socket.userName,
      ticketId: data.ticketId,
    });
  });

  socket.on('stop_typing', (data) => {
    socket.to(`ticket:${data.ticketId}`).emit('user_stop_typing', {
      userName: socket.userName,
      ticketId: data.ticketId,
    });
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.userName}`);
  });
});

// Make io accessible to routes
app.set('io', io);

server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

process.on('unhandledRejection', (err) => {
  console.error(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});
