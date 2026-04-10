const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String },
    fileUrl: { type: String, required: true },
    fileName: { type: String },
    fileType: { type: String, enum: ['pdf', 'image', 'report', 'prescription', 'other'], default: 'other' },
    fileSize: { type: Number },
    mimeType: { type: String },
    tags: [{ type: String }],
    recordDate: { type: Date, default: Date.now },
    doctorRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    doctorName: { type: String },
    appointmentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
    isShared: { type: Boolean, default: false },
    sharedWith: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    consentGranted: { type: Boolean, default: false },
    category: {
      type: String,
      enum: ['lab-report', 'prescription', 'scan', 'vaccination', 'surgery', 'other'],
      default: 'other',
    },
  },
  { timestamps: true }
);

medicalRecordSchema.index({ patient: 1, recordDate: -1 });
medicalRecordSchema.index({ tags: 1 });

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
