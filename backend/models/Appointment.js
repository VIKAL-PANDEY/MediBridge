const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctorProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'DoctorProfile' },
    patientProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'PatientProfile' },
    appointmentDate: { type: Date, required: true },
    slot: {
      day: { type: String },
      startTime: { type: String, required: true },
      endTime: { type: String },
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled', 'rejected'],
      default: 'pending',
    },
    type: { type: String, enum: ['video', 'audio', 'in-person'], default: 'video' },
    symptoms: { type: String },
    notes: { type: String }, // doctor's notes after consultation
    prescription: { type: String },
    followUpDate: { type: Date },
    consultationFee: { type: Number, required: true },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'pending',
    },
    transactionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' },
    cancellationReason: { type: String },
    rejectionReason: { type: String },
    isFollowUp: { type: Boolean, default: false },
    parentAppointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  },
  { timestamps: true }
);

appointmentSchema.index({ patient: 1, appointmentDate: -1 });
appointmentSchema.index({ doctor: 1, appointmentDate: -1 });
appointmentSchema.index({ status: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
