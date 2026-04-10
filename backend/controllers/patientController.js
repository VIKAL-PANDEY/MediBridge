const PatientProfile = require('../models/PatientProfile');
const { calculateHealthScore } = require('../utils/aiEngine');

// @desc  Get patient profile
// @route GET /api/patient/profile
const getPatientProfile = async (req, res) => {
  const profile = await PatientProfile.findOne({ userId: req.user._id });
  if (!profile) return res.status(404).json({ success: false, message: 'Patient profile not found' });
  res.json({ success: true, profile });
};

// @desc  Update patient profile
// @route PUT /api/patient/profile
const updatePatientProfile = async (req, res) => {
  const updates = req.body;
  const profile = await PatientProfile.findOneAndUpdate(
    { userId: req.user._id },
    { $set: updates },
    { new: true, upsert: true }
  );

  // Recalculate health score
  const healthResult = calculateHealthScore(profile);
  profile.healthScore = healthResult.score;
  await profile.save();

  res.json({ success: true, message: 'Profile updated', profile });
};

// @desc  Get patient health score
// @route GET /api/patient/health-score
const getHealthScore = async (req, res) => {
  const profile = await PatientProfile.findOne({ userId: req.user._id });
  if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
  const result = calculateHealthScore(profile);
  // Update stored score
  await PatientProfile.updateOne({ userId: req.user._id }, { $set: { healthScore: result.score } });
  res.json({ success: true, ...result });
};

// @desc  Add family member
// @route POST /api/patient/family
const addFamilyMember = async (req, res) => {
  const profile = await PatientProfile.findOne({ userId: req.user._id });
  if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
  profile.familyMembers.push(req.body);
  await profile.save();
  res.status(201).json({ success: true, message: 'Family member added', familyMembers: profile.familyMembers });
};

// @desc  Remove family member
// @route DELETE /api/patient/family/:memberId
const removeFamilyMember = async (req, res) => {
  const profile = await PatientProfile.findOne({ userId: req.user._id });
  if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
  profile.familyMembers = profile.familyMembers.filter((m) => m._id.toString() !== req.params.memberId);
  await profile.save();
  res.json({ success: true, message: 'Family member removed', familyMembers: profile.familyMembers });
};

// @desc  Add medicine reminder
// @route POST /api/patient/reminders
const addMedicineReminder = async (req, res) => {
  const profile = await PatientProfile.findOne({ userId: req.user._id });
  if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
  profile.medicineReminders.push(req.body);
  await profile.save();
  res.status(201).json({ success: true, message: 'Reminder added', reminders: profile.medicineReminders });
};

// @desc  Get medicine reminders
// @route GET /api/patient/reminders
const getMedicineReminders = async (req, res) => {
  const profile = await PatientProfile.findOne({ userId: req.user._id }).select('medicineReminders');
  if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
  res.json({ success: true, reminders: profile.medicineReminders });
};

module.exports = {
  getPatientProfile,
  updatePatientProfile,
  getHealthScore,
  addFamilyMember,
  removeFamilyMember,
  addMedicineReminder,
  getMedicineReminders,
};
