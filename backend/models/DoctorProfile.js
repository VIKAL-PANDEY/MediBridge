const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  day: { type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], required: true },
  startTime: { type: String, required: true }, // e.g. "09:00"
  endTime: { type: String, required: true },   // e.g. "09:30"
  isAvailable: { type: Boolean, default: true },
});

const doctorProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: true },
    specialization: { type: String, required: true },
    subSpecialization: { type: String },
    experience: { type: Number, default: 0 }, // years
    qualifications: [{ type: String }],
    languages: [{ type: String, default: ['English'] }],
    consultationFee: { type: Number, required: true, default: 500 },
    location: {
      city: { type: String },
      state: { type: String },
      country: { type: String, default: 'India' },
      pincode: { type: String },
    },
    hospital: { type: String },
    bio: { type: String },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalRatings: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
    verificationDocument: { type: String }, // file URL
    registrationNumber: { type: String },
    availability: [slotSchema],
    totalConsultations: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    isOnline: { type: Boolean, default: false },
    profilePhoto: { type: String },
  },
  { timestamps: true }
);

doctorProfileSchema.index({ specialization: 'text', name: 'text', 'location.city': 'text' });

module.exports = mongoose.model('DoctorProfile', doctorProfileSchema);
