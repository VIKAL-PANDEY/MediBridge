const express = require('express');
const router = express.Router();
const { initiatePayment, verifyPayment, getTransactionHistory } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/initiate', protect, initiatePayment);
router.post('/verify', protect, verifyPayment);
router.get('/history', protect, getTransactionHistory);

module.exports = router;
