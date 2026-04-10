const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const {
  searchMedicine,
  getNearbyPharmacies,
  getPharmacyById,
  getMedicinesFromSymptoms,
  recommendAvailableDoctors,
} = require('../controllers/pharmacyController');
const { optionalAuth } = require('../middleware/authMiddleware');

// Medicine search
router.post('/search-medicine', asyncHandler(searchMedicine));

// Nearby pharmacies
router.get('/nearby', asyncHandler(getNearbyPharmacies));

// AI: medicines from symptoms
router.post('/medicines-from-symptoms', optionalAuth, asyncHandler(getMedicinesFromSymptoms));

// AI: recommend alternative doctors when one is unavailable
router.post('/recommend-available-doctors', optionalAuth, asyncHandler(recommendAvailableDoctors));

// Pharmacy order (existing – preserved)
router.post('/order', async (req, res) => {
  const { prescriptionId, pharmacyId, deliveryAddress } = req.body;
  setTimeout(() => {
    res.json({
      success: true,
      orderId: `PHARM-ORD-${Date.now().toString().slice(-6)}`,
      status: 'RECEIVED_BY_PHARMACY',
      estimatedDelivery: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      message: 'e-Prescription successfully transmitted to pharmacy.',
    });
  }, 800);
});

// Pharmacy detail
router.get('/:id', asyncHandler(getPharmacyById));

module.exports = router;
