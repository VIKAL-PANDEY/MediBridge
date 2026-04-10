/**
 * Rule-based AI symptom checker engine
 * Maps symptom clusters → possible conditions → risk levels → specialist recommendations
 */

const symptomDatabase = {
  fever: {
    conditions: ['Viral Infection', 'Bacterial Infection', 'Malaria', 'Dengue', 'Typhoid'],
    specialists: ['General Physician', 'Internal Medicine'],
    riskFactors: ['high_temp', 'chills', 'body_ache'],
  },
  headache: {
    conditions: ['Tension Headache', 'Migraine', 'Hypertension', 'Sinusitis'],
    specialists: ['Neurologist', 'General Physician'],
    riskFactors: ['nausea', 'sensitivity_to_light', 'visual_disturbance'],
  },
  chest_pain: {
    conditions: ['Angina', 'Heart Attack', 'GERD', 'Costochondritis', 'Pleuritis'],
    specialists: ['Cardiologist', 'Emergency Medicine'],
    riskFactors: ['shortness_of_breath', 'arm_pain', 'sweating'],
    highRisk: true,
  },
  cough: {
    conditions: ['Common Cold', 'Bronchitis', 'Asthma', 'COVID-19', 'Tuberculosis'],
    specialists: ['Pulmonologist', 'General Physician'],
    riskFactors: ['phlegm', 'blood', 'persistent'],
  },
  shortness_of_breath: {
    conditions: ['Asthma', 'Pneumonia', 'Heart Failure', 'Anxiety', 'COPD'],
    specialists: ['Pulmonologist', 'Cardiologist'],
    riskFactors: ['chest_pain', 'wheezing', 'blue_lips'],
    highRisk: true,
  },
  abdominal_pain: {
    conditions: ['Gastritis', 'Appendicitis', 'IBS', 'Kidney Stones', 'Ulcer'],
    specialists: ['Gastroenterologist', 'General Surgeon'],
    riskFactors: ['vomiting', 'diarrhea', 'blood_in_stool'],
  },
  fatigue: {
    conditions: ['Anemia', 'Hypothyroidism', 'Diabetes', 'Depression', 'Chronic Fatigue Syndrome'],
    specialists: ['Internal Medicine', 'Endocrinologist'],
    riskFactors: ['weight_change', 'sleep_issues', 'pale_skin'],
  },
  nausea: {
    conditions: ['Gastroenteritis', 'Food Poisoning', 'Pregnancy', 'Migraine', 'Vertigo'],
    specialists: ['General Physician', 'Gastroenterologist'],
    riskFactors: ['vomiting', 'dizziness', 'fever'],
  },
  dizziness: {
    conditions: ['Vertigo', 'Low Blood Pressure', 'Anemia', 'Inner Ear Infection', 'Dehydration'],
    specialists: ['Neurologist', 'ENT Specialist'],
    riskFactors: ['fainting', 'hearing_loss', 'ringing_in_ears'],
  },
  joint_pain: {
    conditions: ['Arthritis', 'Gout', 'Lupus', 'Bursitis', 'Lyme Disease'],
    specialists: ['Rheumatologist', 'Orthopedist'],
    riskFactors: ['swelling', 'morning_stiffness', 'redness'],
  },
  rash: {
    conditions: ['Allergic Reaction', 'Eczema', 'Psoriasis', 'Contact Dermatitis', 'Chickenpox'],
    specialists: ['Dermatologist', 'Allergist'],
    riskFactors: ['itching', 'fever', 'spreading'],
  },
  back_pain: {
    conditions: ['Muscle Strain', 'Herniated Disc', 'Kidney Infection', 'Sciatica', 'Osteoporosis'],
    specialists: ['Orthopedist', 'Neurologist'],
    riskFactors: ['numbness', 'leg_pain', 'bladder_issues'],
  },
  sore_throat: {
    conditions: ['Pharyngitis', 'Tonsillitis', 'Strep Throat', 'Acid Reflux'],
    specialists: ['ENT Specialist', 'General Physician'],
    riskFactors: ['difficulty_swallowing', 'white_patches', 'fever'],
  },
  eye_pain: {
    conditions: ['Conjunctivitis', 'Glaucoma', 'Corneal Abrasion', 'Migraine'],
    specialists: ['Ophthalmologist', 'Neurologist'],
    riskFactors: ['vision_loss', 'redness', 'discharge'],
  },
  urinary_issues: {
    conditions: ['UTI', 'Kidney Stones', 'Prostatitis', 'Overactive Bladder'],
    specialists: ['Urologist', 'Nephrologist'],
    riskFactors: ['blood_in_urine', 'pain', 'frequency'],
  },
};

const HIGH_RISK_SYMPTOMS = ['chest_pain', 'shortness_of_breath', 'stroke', 'unconscious', 'severe_bleeding'];

const parseSymptoms = (symptomText) => {
  const text = symptomText.toLowerCase();
  const matched = [];

  const keywordMap = {
    fever: ['fever', 'temperature', 'hot', 'chills'],
    headache: ['headache', 'head pain', 'head ache', 'migraine'],
    chest_pain: ['chest pain', 'chest tightness', 'chest pressure', 'heart pain'],
    cough: ['cough', 'coughing', 'dry cough', 'wet cough'],
    shortness_of_breath: ['shortness of breath', 'breathing difficulty', 'cant breathe', "can't breathe", 'breathless'],
    abdominal_pain: ['stomach pain', 'abdominal pain', 'belly pain', 'stomach ache', 'tummy pain'],
    fatigue: ['fatigue', 'tired', 'exhaustion', 'weakness', 'lethargy'],
    nausea: ['nausea', 'nauseous', 'feel sick', 'queasy'],
    dizziness: ['dizziness', 'dizzy', 'vertigo', 'lightheaded'],
    joint_pain: ['joint pain', 'arthritis', 'joint ache', 'knee pain', 'hip pain'],
    rash: ['rash', 'skin rash', 'hives', 'redness', 'itching'],
    back_pain: ['back pain', 'backache', 'lower back', 'spine pain'],
    sore_throat: ['sore throat', 'throat pain', 'throat ache', 'difficulty swallowing'],
    eye_pain: ['eye pain', 'eye ache', 'blurry vision', 'red eye'],
    urinary_issues: ['urinary', 'urine', 'bladder', 'burning urination', 'frequent urination'],
  };

  for (const [symptom, keywords] of Object.entries(keywordMap)) {
    if (keywords.some((kw) => text.includes(kw))) {
      matched.push(symptom);
    }
  }

  return matched;
};

const assessRisk = (matchedSymptoms, additionalInfo = {}) => {
  const hasHighRisk = matchedSymptoms.some((s) => HIGH_RISK_SYMPTOMS.includes(s));
  const symptomCount = matchedSymptoms.length;
  const { age, hasChronicCondition } = additionalInfo;

  if (hasHighRisk) return 'High';
  if (symptomCount >= 3 || (age > 60 && symptomCount >= 2) || hasChronicCondition) return 'Medium';
  return 'Low';
};

const analyzeSymptoms = (symptomText, patientInfo = {}) => {
  const matched = parseSymptoms(symptomText);

  if (matched.length === 0) {
    return {
      success: false,
      message: 'Could not identify specific symptoms. Please describe in more detail.',
      possibleConditions: [],
      riskLevel: 'Unknown',
      recommendedSpecialists: [],
      urgency: 'Please consult a general physician for proper evaluation.',
    };
  }

  const conditions = new Set();
  const specialists = new Set();

  matched.forEach((symptom) => {
    if (symptomDatabase[symptom]) {
      symptomDatabase[symptom].conditions.forEach((c) => conditions.add(c));
      symptomDatabase[symptom].specialists.forEach((s) => specialists.add(s));
    }
  });

  const riskLevel = assessRisk(matched, patientInfo);

  const urgencyMap = {
    High: '🚨 Seek immediate medical attention. Visit emergency room or call ambulance.',
    Medium: '⚠️ Consult a doctor within 24 hours. Do not delay.',
    Low: '✅ Monitor your symptoms. Schedule a doctor appointment if symptoms persist beyond 2-3 days.',
  };

  const disclaimerNote = 'This is an AI-based preliminary assessment and NOT a medical diagnosis. Always consult a qualified healthcare professional.';

  return {
    success: true,
    analyzedSymptoms: matched,
    possibleConditions: Array.from(conditions).slice(0, 5),
    riskLevel,
    recommendedSpecialists: Array.from(specialists).slice(0, 3),
    urgency: urgencyMap[riskLevel],
    disclaimer: disclaimerNote,
    selfCare:
      riskLevel === 'Low'
        ? ['Rest adequately', 'Stay hydrated', 'Monitor temperature', 'Avoid self-medication']
        : [],
  };
};

const calculateHealthScore = (patientProfile) => {
  let score = 100;
  const factors = [];

  if (!patientProfile) return { score: 0, factors: [] };

  // Deduct for chronic conditions
  const chronicCount = (patientProfile.chronicConditions || []).length;
  if (chronicCount > 0) {
    const deduction = Math.min(chronicCount * 10, 30);
    score -= deduction;
    factors.push({ factor: `${chronicCount} chronic condition(s)`, impact: -deduction });
  }

  // Deduct for active medical history
  const activeConditions = (patientProfile.medicalHistory || []).filter((h) => h.status === 'active').length;
  if (activeConditions > 0) {
    score -= activeConditions * 5;
    factors.push({ factor: `${activeConditions} active condition(s)`, impact: -(activeConditions * 5) });
  }

  // Deduct for allergies (minor risk indicator)
  if ((patientProfile.allergies || []).length > 2) {
    score -= 5;
    factors.push({ factor: 'Multiple allergies', impact: -5 });
  }

  // Deduct for missing basic health info
  if (!patientProfile.bloodGroup) {
    score -= 2;
    factors.push({ factor: 'Blood group not recorded', impact: -2 });
  }

  score = Math.max(0, Math.min(100, score));

  return {
    score: Math.round(score),
    grade: score >= 80 ? 'Good' : score >= 60 ? 'Fair' : score >= 40 ? 'Poor' : 'Critical',
    factors,
    recommendations:
      score < 80
        ? ['Schedule regular health checkups', 'Follow prescribed medications', 'Maintain a healthy diet', 'Exercise regularly']
        : ['Keep up the good work!', 'Regular health monitoring recommended'],
  };
};

module.exports = { analyzeSymptoms, calculateHealthScore };
