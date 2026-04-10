const express = require('express');
const router = express.Router();
const {
  createAppointment, getAppointments, getAppointmentById,
  updateAppointment, getUpcomingAppointments,
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/create', protect, createAppointment);
router.get('/get', protect, getAppointments);
router.get('/upcoming', protect, getUpcomingAppointments);
router.get('/:id', protect, getAppointmentById);
router.put('/update/:id', protect, updateAppointment);

module.exports = router;
