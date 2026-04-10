const Transaction = require('../models/Transaction');
const Appointment = require('../models/Appointment');

// @desc  Initiate payment (Razorpay or mock)
// @route POST /api/payment/initiate
const initiatePayment = async (req, res) => {
  const { appointmentId } = req.body;
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

  const amount = appointment.consultationFee * 100; // in paise

  // Try Razorpay if keys available
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_ID !== 'rzp_test_XXXXXXXXXX') {
    try {
      const Razorpay = require('razorpay');
      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
      const order = await razorpay.orders.create({
        amount,
        currency: 'INR',
        receipt: `receipt_${appointmentId}_${Date.now()}`,
        notes: { appointmentId: appointmentId.toString() },
      });

      const transaction = await Transaction.create({
        user: req.user._id,
        appointment: appointmentId,
        amount: appointment.consultationFee,
        razorpayOrderId: order.id,
        status: 'created',
        receipt: order.receipt,
      });

      return res.json({
        success: true,
        orderId: order.id,
        amount,
        currency: 'INR',
        key: process.env.RAZORPAY_KEY_ID,
        transactionId: transaction._id,
        mode: 'razorpay',
      });
    } catch (err) {
      console.error('Razorpay error:', err.message);
    }
  }

  // Mock payment fallback
  const mockOrderId = `mock_order_${Date.now()}`;
  const transaction = await Transaction.create({
    user: req.user._id,
    appointment: appointmentId,
    amount: appointment.consultationFee,
    razorpayOrderId: mockOrderId,
    status: 'created',
    receipt: `receipt_${appointmentId}`,
  });

  res.json({
    success: true,
    orderId: mockOrderId,
    amount,
    currency: 'INR',
    transactionId: transaction._id,
    mode: 'mock',
    message: 'Mock payment initiated (no real Razorpay keys configured)',
  });
};

// @desc  Verify / confirm payment
// @route POST /api/payment/verify
const verifyPayment = async (req, res) => {
  const { transactionId, razorpayPaymentId, razorpayOrderId, razorpaySignature, mock } = req.body;

  const transaction = await Transaction.findById(transactionId);
  if (!transaction) return res.status(404).json({ success: false, message: 'Transaction not found' });

  if (mock) {
    // Mock verification - always succeeds
    transaction.status = 'paid';
    transaction.razorpayPaymentId = razorpayPaymentId || `mock_pay_${Date.now()}`;
    await transaction.save();

    await Appointment.findByIdAndUpdate(transaction.appointment, {
      paymentStatus: 'paid',
      status: 'confirmed',
      transactionId: transaction._id,
    });

    return res.json({ success: true, message: 'Payment confirmed (mock)', transaction });
  }

  // Real Razorpay signature verification
  const crypto = require('crypto');
  const generated = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  if (generated !== razorpaySignature) {
    return res.status(400).json({ success: false, message: 'Payment verification failed' });
  }

  transaction.status = 'paid';
  transaction.razorpayPaymentId = razorpayPaymentId;
  transaction.razorpaySignature = razorpaySignature;
  await transaction.save();

  await Appointment.findByIdAndUpdate(transaction.appointment, {
    paymentStatus: 'paid',
    status: 'confirmed',
    transactionId: transaction._id,
  });

  res.json({ success: true, message: 'Payment verified successfully', transaction });
};

// @desc  Get transaction history for user
// @route GET /api/payment/history
const getTransactionHistory = async (req, res) => {
  const transactions = await Transaction.find({ user: req.user._id })
    .populate('appointment', 'appointmentDate slot status')
    .sort({ createdAt: -1 });
  res.json({ success: true, transactions });
};

module.exports = { initiatePayment, verifyPayment, getTransactionHistory };
