const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getAllUsers, getUserById, changePassword } = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/', protect, getAllUsers);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.get('/:id', protect, getUserById);

module.exports = router;
