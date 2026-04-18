const express = require('express');
const router = express.Router();
const { deposit, transfer, withdraw, getTransactionHistory, getBalance } = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/deposit', protect, deposit);
router.post('/transfer', protect, transfer);
router.post('/withdraw', protect, withdraw);
router.get('/history', protect, getTransactionHistory);
router.get('/balance', protect, getBalance);

module.exports = router;
