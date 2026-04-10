const { analyzeSymptoms, calculateHealthScore } = require('../utils/aiEngine');
const PatientProfile = require('../models/PatientProfile');
const DoctorProfile = require('../models/DoctorProfile');

// @desc  Analyze symptoms
// @route POST /api/ai/symptom-check
const symptomCheck = async (req, res) => {
  const { symptoms, age, hasChronicCondition } = req.body;
  if (!symptoms) {
    return res.status(400).json({ success: false, message: 'Please provide symptoms' });
  }

  const result = analyzeSymptoms(symptoms, { age, hasChronicCondition });

  // If logged in as patient, get doctor recommendations based on specialist output
  let doctorRecommendations = [];
  if (req.user && result.recommendedSpecialists && result.recommendedSpecialists.length > 0) {
    const specialization = result.recommendedSpecialists[0];
    doctorRecommendations = await DoctorProfile.find({
      specialization: { $regex: specialization, $options: 'i' },
    })
      .populate('userId', 'name avatar')
      .limit(3)
      .sort({ rating: -1 });
  }

  res.json({
    success: true,
    analysis: result,
    doctorRecommendations,
  });
};

// @desc  Get doctor recommendations based on symptoms + location
// @route POST /api/ai/recommend-doctor
const recommendDoctor = async (req, res) => {
  const { symptoms, city, language } = req.body;
  if (!symptoms) return res.status(400).json({ success: false, message: 'Symptoms required' });

  const analyzed = analyzeSymptoms(symptoms);
  const query = {};

  if (analyzed.recommendedSpecialists && analyzed.recommendedSpecialists.length > 0) {
    query.specialization = { $regex: analyzed.recommendedSpecialists[0], $options: 'i' };
  }
  if (city) query['location.city'] = { $regex: city, $options: 'i' };
  if (language) query.languages = { $in: [new RegExp(language, 'i')] };

  const doctors = await DoctorProfile.find(query)
    .populate('userId', 'name email avatar')
    .sort({ rating: -1, totalConsultations: -1 })
    .limit(5);

  res.json({ success: true, analysis: analyzed, recommendedDoctors: doctors });
};

// @desc  Get health score for logged-in patient
// @route GET /api/ai/health-score
const getHealthScore = async (req, res) => {
  const profile = await PatientProfile.findOne({ userId: req.user._id });
  if (!profile) return res.status(404).json({ success: false, message: 'Patient profile not found' });
  const result = calculateHealthScore(profile);
  res.json({ success: true, ...result });
};

module.exports = { symptomCheck, recommendDoctor, getHealthScore };
