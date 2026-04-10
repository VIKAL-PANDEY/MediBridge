const Pharmacy = require('../models/Pharmacy');
const DoctorProfile = require('../models/DoctorProfile');
const { analyzeSymptoms } = require('../utils/aiEngine');

// ─────────────────────────────────────────────────────────────────────────────
// Helper: calculate distance between two lat/lng points (Haversine)
// ─────────────────────────────────────────────────────────────────────────────
const haversineDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// ─────────────────────────────────────────────────────────────────────────────
// Helper: get current day key
// ─────────────────────────────────────────────────────────────────────────────
const getCurrentDayKey = () => {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  return days[new Date().getDay()];
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc  Search for a medicine across all pharmacies
// @route POST /api/pharmacy/search-medicine
// ─────────────────────────────────────────────────────────────────────────────
const searchMedicine = async (req, res) => {
  const { medicineName, userLat, userLng, sortBy = 'price' } = req.body;
  if (!medicineName) return res.status(400).json({ success: false, message: 'Medicine name is required' });

  const pharmacies = await Pharmacy.find({ isActive: true });
  const results = [];

  pharmacies.forEach((pharmacy) => {
    const matchedMeds = pharmacy.medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(medicineName.toLowerCase()) ||
        m.genericName?.toLowerCase().includes(medicineName.toLowerCase()) ||
        m.brand?.toLowerCase().includes(medicineName.toLowerCase())
    );

    if (matchedMeds.length > 0) {
      let distanceKm = null;
      let travelTime = null;

      if (userLat && userLng && pharmacy.location?.coordinates?.length === 2) {
        const [lng, lat] = pharmacy.location.coordinates;
        distanceKm = haversineDistance(parseFloat(userLat), parseFloat(userLng), lat, lng);
        travelTime = Math.round((distanceKm / 30) * 60); // assume 30 km/h avg speed
      }

      const dayKey = getCurrentDayKey();
      const hours = pharmacy.operatingHours?.[dayKey];
      const isOpenNow =
        !hours?.isClosed &&
        hours?.open &&
        hours?.close &&
        (() => {
          const now = new Date();
          const [oh, om] = hours.open.split(':').map(Number);
          const [ch, cm] = hours.close.split(':').map(Number);
          const cur = now.getHours() * 60 + now.getMinutes();
          return cur >= oh * 60 + om && cur <= ch * 60 + cm;
        })();

      matchedMeds.forEach((med) => {
        results.push({
          medicine: {
            id: med._id,
            name: med.name,
            genericName: med.genericName,
            brand: med.brand,
            price: med.price,
            stock: med.stock,
            unit: med.unit,
            inStock: med.stock > 0,
            requiresPrescription: med.requiresPrescription,
          },
          pharmacy: {
            id: pharmacy._id,
            name: pharmacy.name,
            ownerName: pharmacy.ownerName,
            phone: pharmacy.phone,
            email: pharmacy.email,
            address: pharmacy.address,
            city: pharmacy.city,
            state: pharmacy.state,
            pincode: pharmacy.pincode,
            coordinates: pharmacy.location?.coordinates,
            rating: pharmacy.rating,
            isOnline: pharmacy.isOnline,
            isPhysical: pharmacy.isPhysical,
            deliveryAvailable: pharmacy.deliveryAvailable,
            operatingHours: pharmacy.operatingHours,
            todayHours: hours,
            isOpenNow,
          },
          distance: distanceKm ? parseFloat(distanceKm.toFixed(2)) : null,
          travelTimeMinutes: travelTime,
          isBestValue: false, // will be updated below
        });
      });
    }
  });

  // Sort
  if (sortBy === 'price') {
    results.sort((a, b) => a.medicine.price - b.medicine.price);
  } else if (sortBy === 'distance') {
    results.sort((a, b) => {
      if (a.distance === null) return 1;
      if (b.distance === null) return -1;
      return a.distance - b.distance;
    });
  } else if (sortBy === 'rating') {
    results.sort((a, b) => b.pharmacy.rating - a.pharmacy.rating);
  }

  // Mark best value: in-stock + cheapest + nearest
  const inStockResults = results.filter((r) => r.medicine.inStock);
  if (inStockResults.length > 0) {
    const cheapest = Math.min(...inStockResults.map((r) => r.medicine.price));
    const nearest = Math.min(...inStockResults.filter((r) => r.distance !== null).map((r) => r.distance));

    inStockResults.forEach((r) => {
      const priceScore = cheapest > 0 ? (cheapest / r.medicine.price) * 0.6 : 0.6;
      const distScore =
        r.distance !== null && nearest > 0
          ? (nearest / r.distance) * 0.4
          : 0.2;
      r.score = priceScore + distScore;
    });

    const bestResult = inStockResults.reduce((best, cur) =>
      cur.score > best.score ? cur : best
    );
    // Mark it in original results array
    const idx = results.findIndex(
      (r) =>
        r.pharmacy.id.toString() === bestResult.pharmacy.id.toString() &&
        r.medicine.brand === bestResult.medicine.brand
    );
    if (idx !== -1) results[idx].isBestValue = true;
  }

  res.json({
    success: true,
    query: medicineName,
    totalResults: results.length,
    results,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc  Get nearby pharmacies
// @route GET /api/pharmacy/nearby
// ─────────────────────────────────────────────────────────────────────────────
const getNearbyPharmacies = async (req, res) => {
  const { lat, lng, radiusKm = 10 } = req.query;

  let pharmacies;
  if (lat && lng) {
    pharmacies = await Pharmacy.find({
      isActive: true,
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseFloat(radiusKm) * 1000, // meters
        },
      },
    }).limit(20);

    pharmacies = pharmacies.map((p) => {
      const [pLng, pLat] = p.location.coordinates;
      const distanceKm = haversineDistance(parseFloat(lat), parseFloat(lng), pLat, pLng);
      const dayKey = getCurrentDayKey();
      const hours = p.operatingHours?.[dayKey];
      return {
        ...p.toObject(),
        distanceKm: parseFloat(distanceKm.toFixed(2)),
        isOpenNow: !hours?.isClosed && !!hours?.open,
      };
    });
  } else {
    pharmacies = await Pharmacy.find({ isActive: true }).limit(20);
  }

  res.json({ success: true, pharmacies });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc  Get pharmacy details
// @route GET /api/pharmacy/:id
// ─────────────────────────────────────────────────────────────────────────────
const getPharmacyById = async (req, res) => {
  const pharmacy = await Pharmacy.findById(req.params.id);
  if (!pharmacy) return res.status(404).json({ success: false, message: 'Pharmacy not found' });
  res.json({ success: true, pharmacy });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc  AI: medicines from symptoms
// @route POST /api/pharmacy/medicines-from-symptoms
// ─────────────────────────────────────────────────────────────────────────────
const getMedicinesFromSymptoms = async (req, res) => {
  const { symptoms } = req.body;
  if (!symptoms) return res.status(400).json({ success: false, message: 'Symptoms required' });

  const analysis = analyzeSymptoms(symptoms);
  const conditionMedicineMap = {
    'Viral Infection': ['Paracetamol', 'Ibuprofen', 'Vitamin C'],
    'Bacterial Infection': ['Amoxicillin', 'Azithromycin'],
    'Malaria': ['Chloroquine', 'Artemether'],
    'Dengue': ['Paracetamol', 'ORS'],
    'Tension Headache': ['Paracetamol', 'Ibuprofen'],
    'Migraine': ['Sumatriptan', 'Ibuprofen', 'Naproxen'],
    'Hypertension': ['Amlodipine', 'Losartan'],
    'Sinusitis': ['Levocetirizine', 'Amoxicillin', 'Steam Inhalation'],
    'Common Cold': ['Paracetamol', 'Cetirizine', 'Vitamin C'],
    'Bronchitis': ['Azithromycin', 'Ambroxol', 'Montelukast'],
    'Asthma': ['Salbutamol', 'Montelukast', 'Budesonide'],
    'Gastritis': ['Pantoprazole', 'Omeprazole', 'Ranitidine'],
    'Appendicitis': ['Metronidazole', 'Amoxicillin'],
    'IBS': ['Mebeverine', 'Probiotics'],
    'Anemia': ['Iron Supplement', 'Vitamin B12', 'Folic Acid'],
    'Hypothyroidism': ['Levothyroxine'],
    'Diabetes': ['Metformin', 'Glipizide'],
    'Allergic Reaction': ['Cetirizine', 'Levocetirizine', 'Hydrocortisone'],
    'Eczema': ['Hydrocortisone cream', 'Cetirizine'],
    'UTI': ['Nitrofurantoin', 'Ciprofloxacin', 'Trimethoprim'],
    'Arthritis': ['Ibuprofen', 'Diclofenac', 'Methotrexate'],
    'Vertigo': ['Betahistine', 'Cinnarizine'],
    'Food Poisoning': ['ORS', 'Metronidazole', 'Domperidone'],
    'Typhoid': ['Azithromycin', 'Cefixime'],
    'Pharyngitis': ['Amoxicillin', 'Antiseptic gargles'],
    'Tonsillitis': ['Amoxicillin', 'Paracetamol', 'Ibuprofen'],
  };

  const suggestedMedicines = new Set();
  (analysis.possibleConditions || []).forEach((condition) => {
    (conditionMedicineMap[condition] || []).forEach((med) => suggestedMedicines.add(med));
  });

  res.json({
    success: true,
    analysis,
    suggestedMedicines: Array.from(suggestedMedicines),
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc  Smart doctor recommendation when selected doctor is unavailable
// @route POST /api/pharmacy/recommend-available-doctors
// ─────────────────────────────────────────────────────────────────────────────
const recommendAvailableDoctors = async (req, res) => {
  const { originalDoctorId, symptoms, specialization, userLat, userLng, day, timeSlot } = req.body;

  const query = { isVerified: true };
  if (specialization) query.specialization = { $regex: specialization, $options: 'i' };

  // If symptoms provided, use AI analysis
  let aiSpecialization = null;
  if (symptoms && !specialization) {
    const analysis = analyzeSymptoms(symptoms);
    aiSpecialization = analysis.recommendedSpecialists?.[0];
    if (aiSpecialization) query.specialization = { $regex: aiSpecialization, $options: 'i' };
  }

  let doctors = await DoctorProfile.find(query)
    .populate('userId', 'name email avatar')
    .sort({ rating: -1, totalConsultations: -1 })
    .limit(10);

  // Filter out original doctor
  if (originalDoctorId) {
    doctors = doctors.filter(
      (d) => d._id.toString() !== originalDoctorId && d.userId?._id?.toString() !== originalDoctorId
    );
  }

  // Add availability check for the requested day
  let filteredDoctors = doctors;
  if (day) {
    filteredDoctors = doctors.filter((d) =>
      d.availability?.some((slot) => slot.day === day && slot.isAvailable)
    );
    if (filteredDoctors.length === 0) filteredDoctors = doctors; // fallback
  }

  // Enrich with distance, estimated wait time
  const enriched = filteredDoctors.slice(0, 5).map((doc) => {
    let distanceKm = null;
    if (userLat && userLng) {
      // Use mock coordinates from hospital address (in real app you'd geocode)
      const mockLat = 12.9716 + (Math.random() - 0.5) * 0.1;
      const mockLng = 77.5946 + (Math.random() - 0.5) * 0.1;
      distanceKm = haversineDistance(parseFloat(userLat), parseFloat(userLng), mockLat, mockLng);
    }

    const availableSlots = day
      ? (doc.availability || []).filter((s) => s.day === day && s.isAvailable)
      : (doc.availability || []).filter((s) => s.isAvailable);

    return {
      _id: doc._id,
      userId: doc.userId,
      name: doc.name,
      specialization: doc.specialization,
      experience: doc.experience,
      rating: doc.rating,
      totalConsultations: doc.totalConsultations,
      consultationFee: doc.consultationFee,
      hospital: doc.hospital,
      location: doc.location,
      isOnline: doc.isOnline,
      isVerified: doc.isVerified,
      profilePhoto: doc.profilePhoto,
      availableSlots,
      distanceKm: distanceKm ? parseFloat(distanceKm.toFixed(2)) : null,
      estimatedWaitMinutes: Math.floor(Math.random() * 20) + 5, // 5–25 min
    };
  });

  res.json({
    success: true,
    reason: 'Original doctor unavailable for requested slot',
    suggestedSpecialization: aiSpecialization || specialization,
    alternativeDoctors: enriched,
  });
};

module.exports = {
  searchMedicine,
  getNearbyPharmacies,
  getPharmacyById,
  getMedicinesFromSymptoms,
  recommendAvailableDoctors,
};
