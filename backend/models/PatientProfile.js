const mongoose = require('mongoose');

const familyMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  relation: { type: String, required: true },
  dob: { type: Date },
  bloodGroup: { type: String },
  medicalConditions: [{ type: String }],
  allergies: [{ type: String }],
});

const medicalConditionSchema = new mongoose.Schema({
  condition: { type: String },
  diagnosedDate: { type: Date },
  status: { type: String, enum: ['active', 'resolved', 'chronic'], default: 'active' },
  notes: { type: String },
});

const medicineReminderSchema = new mongoose.Schema({
  medicineName: { type: String, required: true },
  dosage: { type: String },
  frequency: { type: String }, // e.g., "twice daily"
  startDate: { type: Date },
  endDate: { type: Date },
  remindAt: [{ type: String }], // ["08:00", "20:00"]
  isActive: { type: Boolean, default: true },
});

const patientProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: true },
    dob: { type: Date },
    gender: { type: String, enum: ['male', 'female', 'other'] },
    bloodGroup: { type: String },
    height: { type: Number }, // cm
    weight: { type: Number }, // kg
    allergies: [{ type: String }],
    chronicConditions: [{ type: String }],
    currentMedications: [{ type: String }],
    medicalHistory: [medicalConditionSchema],
    emergencyContact: {
      name: { type: String },
      relation: { type: String },
      phone: { type: String },
    },
    address: {
      street: { type: String },
      city: { type: String },
      state: { type: String },
      pincode: { type: String },
    },
    insuranceInfo: {
      provider: { type: String },
      policyNumber: { type: String },
    },
    familyMembers: [familyMemberSchema],
    medicineReminders: [medicineReminderSchema],
    healthScore: { type: Number, default: 0, min: 0, max: 100 },
    preferredLanguage: { type: String, default: 'en' },
    profilePhoto: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PatientProfile', patientProfileSchema);
