const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const { symptomCheck, recommendDoctor, getHealthScore } = require('../controllers/aiController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

router.post('/symptom-check', optionalAuth, asyncHandler(symptomCheck));
router.post('/recommend-doctor', optionalAuth, asyncHandler(recommendDoctor));
router.get('/health-score', protect, asyncHandler(getHealthScore));

module.exports = router;
