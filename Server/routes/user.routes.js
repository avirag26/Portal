const express = require('express');
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  toggleBlockUser,
  blockUser,
  unblockUser,
} = require('../controllers/user.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const advancedResults = require('../middleware/advancedResults');
const User = require('../models/User');

const router = express.Router();

// All routes below this middleware will be protected and only accessible by admin
router.use(protect);
router.use(authorize('admin'));

router
  .route('/')
  .get(advancedResults(User), getUsers)
  .post(createUser);

router
  .route('/:id')
  .get(getUser)
  .put(updateUser)
  .delete(deleteUser);

router.route('/:id/block').put(toggleBlockUser);
router.put('/:id/block-user', blockUser);
router.put('/:id/unblock-user', unblockUser);

module.exports = router;
