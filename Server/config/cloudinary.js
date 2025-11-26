const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
const path = require('path');

// Check if Cloudinary is configured
const isCloudinaryConfigured = 
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_API_SECRET &&
  process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name_here';

let ticketStorage;
let chatStorage;

if (isCloudinaryConfigured) {
  // Configure Cloudinary
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  // Storage for ticket attachments
  ticketStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: 'brototype-helpdesk/tickets',
      allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'doc', 'docx'],
      resource_type: 'auto',
      transformation: [{ width: 1000, height: 1000, crop: 'limit' }],
    },
  });

  // Storage for chat attachments
  chatStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: 'brototype-helpdesk/chat',
      allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'doc', 'docx', 'txt'],
      resource_type: 'auto',
      transformation: [{ width: 1000, height: 1000, crop: 'limit' }],
    },
  });

  console.log('✓ Cloudinary configured - files will upload to cloud');
} else {
  // Fallback to local storage
  console.log('⚠ Cloudinary not configured - using local storage');
  console.log('  Add credentials to .env to enable cloud storage');

  // Local storage for ticket attachments
  ticketStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, path.join(__dirname, '..', 'uploads'));
    },
    filename: (req, file, cb) => {
      const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      cb(null, unique + ext);
    },
  });

  // Local storage for chat attachments
  chatStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, path.join(__dirname, '..', 'uploads', 'chat'));
    },
    filename: (req, file, cb) => {
      const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      cb(null, unique + ext);
    },
  });
}

module.exports = {
  cloudinary,
  ticketStorage,
  chatStorage,
  isCloudinaryConfigured,
};
