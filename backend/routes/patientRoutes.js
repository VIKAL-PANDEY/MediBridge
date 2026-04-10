const express = require('express');
const router = express.Router();
const {
  getPatientProfile, updatePatientProfile, getHealthScore,
  addFamilyMember, removeFamilyMember, addMedicineReminder, getMedicineReminders,
} = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/profile', protect, authorize('patient'), getPatientProfile);
router.put('/profile', protect, authorize('patient'), updatePatientProfile);
router.get('/health-score', protect, authorize('patient'), getHealthScore);
router.post('/family', protect, authorize('patient'), addFamilyMember);
router.delete('/family/:memberId', protect, authorize('patient'), removeFamilyMember);
router.get('/reminders', protect, authorize('patient'), getMedicineReminders);
router.post('/reminders', protect, authorize('patient'), addMedicineReminder);

module.exports = router;
