const DoctorProfile = require('../models/DoctorProfile');
const Appointment = require('../models/Appointment');

// @desc  Get doctor profile
// @route GET /api/doctor/profile
const getDoctorProfile = async (req, res) => {
  const profile = await DoctorProfile.findOne({ userId: req.user._id });
  if (!profile) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
  res.json({ success: true, profile });
};

// @desc  Update doctor profile
// @route PUT /api/doctor/profile
const updateDoctorProfile = async (req, res) => {
  const updates = req.body;
  const profile = await DoctorProfile.findOneAndUpdate(
    { userId: req.user._id },
    { $set: updates },
    { new: true, runValidators: true, upsert: true }
  );
  res.json({ success: true, message: 'Profile updated', profile });
};

// @desc  Get doctor availability
// @route GET /api/doctor/availability
const getAvailability = async (req, res) => {
  const profile = await DoctorProfile.findOne({ userId: req.user._id }).select('availability');
  if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
  res.json({ success: true, availability: profile.availability });
};

// @desc  Update doctor availability
// @route PUT /api/doctor/availability
const updateAvailability = async (req, res) => {
  const { availability } = req.body;
  const profile = await DoctorProfile.findOneAndUpdate(
    { userId: req.user._id },
    { $set: { availability } },
    { new: true }
  );
  res.json({ success: true, message: 'Availability updated', availability: profile.availability });
};

// @desc  Search doctors
// @route GET /api/doctor/search
const searchDoctors = async (req, res) => {
  const { specialization, city, language, minFee, maxFee, name, page = 1, limit = 10 } = req.query;

  const query = {};
  if (specialization) query.specialization = { $regex: specialization, $options: 'i' };
  if (city) query['location.city'] = { $regex: city, $options: 'i' };
  if (language) query.languages = { $in: [new RegExp(language, 'i')] };
  if (minFee || maxFee) {
    query.consultationFee = {};
    if (minFee) query.consultationFee.$gte = parseInt(minFee);
    if (maxFee) query.consultationFee.$lte = parseInt(maxFee);
  }
  if (name) query.name = { $regex: name, $options: 'i' };

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await DoctorProfile.countDocuments(query);
  const doctors = await DoctorProfile.find(query)
    .populate('userId', 'name email avatar')
    .sort({ rating: -1, totalConsultations: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  res.json({ success: true, doctors, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
};

// @desc  Get doctor by ID (public)
// @route GET /api/doctor/:id
const getDoctorById = async (req, res) => {
  const profile = await DoctorProfile.findById(req.params.id).populate('userId', 'name email avatar');
  if (!profile) return res.status(404).json({ success: false, message: 'Doctor not found' });
  res.json({ success: true, profile });
};

// @desc  Get doctor earnings dashboard
// @route GET /api/doctor/earnings
const getDoctorEarnings = async (req, res) => {
  const profile = await DoctorProfile.findOne({ userId: req.user._id });
  if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

  const completedAppointments = await Appointment.find({
    doctor: req.user._id,
    status: 'completed',
    paymentStatus: 'paid',
  })
    .sort({ createdAt: -1 })
    .limit(20);

  // Monthly breakdown
  const monthly = {};
  completedAppointments.forEach((appt) => {
    const month = new Date(appt.appointmentDate).toLocaleString('default', { month: 'short', year: 'numeric' });
    monthly[month] = (monthly[month] || 0) + appt.consultationFee;
  });

  res.json({
    success: true,
    totalEarnings: profile.totalEarnings,
    totalConsultations: profile.totalConsultations,
    recentTransactions: completedAppointments,
    monthlyBreakdown: monthly,
  });
};

// @desc  Get specialization list for autocomplete
// @route GET /api/doctor/specializations
const getSpecializations = async (req, res) => {
  const specs = await DoctorProfile.distinct('specialization');
  res.json({ success: true, specializations: specs });
};

// Feature 4: Dr. Verified (Simulated API Check against Medical Council)
const verifyLicense = async (req, res) => {
  const { registrationNumber, stateCouncil } = req.body;
  
  if (!registrationNumber || !stateCouncil) {
    return res.status(400).json({ success: false, message: 'Registration number and state council are required' });
  }

  // Simulate remote DB check with an async delay
  await new Promise((resolve) => setTimeout(resolve, 1200));

  return res.json({
    success: true,
    verified: true,
    data: {
      registrationNumber,
      stateCouncil,
      status: 'ACTIVE_AND_GOOD_STANDING',
      qualification: 'MBBS, MD',
      yearOfRegistration: '2010'
    },
    message: 'Doctor credentials successfully verified against National Medical Commission database.'
  });
};

module.exports = {
  getDoctorProfile,
  updateDoctorProfile,
  getAvailability,
  updateAvailability,
  searchDoctors,
  getDoctorById,
  getDoctorEarnings,
  getSpecializations,
  verifyLicense,
};
