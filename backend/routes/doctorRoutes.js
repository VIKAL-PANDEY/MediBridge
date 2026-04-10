const express = require('express');
const router = express.Router();
const {
  getDoctorProfile, updateDoctorProfile, getAvailability, updateAvailability,
  searchDoctors, getDoctorById, getDoctorEarnings, getSpecializations,
  verifyLicense,
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/search', searchDoctors);
router.post('/verify-license', verifyLicense);
router.get('/specializations', getSpecializations);
router.get('/profile', protect, authorize('doctor'), getDoctorProfile);
router.put('/profile', protect, authorize('doctor'), updateDoctorProfile);
router.get('/availability', protect, authorize('doctor'), getAvailability);
router.put('/availability', protect, authorize('doctor'), updateAvailability);
router.get('/earnings', protect, authorize('doctor'), getDoctorEarnings);
router.get('/:id', getDoctorById);

module.exports = router;
