const express = require('express');
const router = express.Router();

// Simulated Emergency/SOS feature mapping to Feature 3
router.post('/sos', async (req, res) => {
  const { coords, patientId, emergencyContext } = req.body;
  if (!coords) return res.status(400).json({ success: false, message: 'Geolocation required for SOS' });

  // Simulate pushing notification to nearest doctors via WebSockets
  if (req.io) {
    req.io.emit('emergency_alert_global', {
      type: 'SOS',
      coords,
      patientId,
      context: emergencyContext || 'Urgent Medical Assistance Required',
      timestamp: new Date()
    });
  }

  res.json({
    success: true,
    message: 'High-priority SOS alert broadcasted to 5 nearby active doctors.',
    priority: 'CRITICAL',
    dispatched: true
  });
});

module.exports = router;
