const MedicalRecord = require('../models/MedicalRecord');
const path = require('path');
const fs = require('fs');

// @desc  Upload medical record
// @route POST /api/records/upload
const uploadRecord = async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

  const { title, description, category, tags, doctorName, recordDate } = req.body;
  const ext = path.extname(req.file.originalname).toLowerCase();
  const fileType = ['.pdf'].includes(ext) ? 'pdf' : ['.jpg', '.jpeg', '.png', '.gif'].includes(ext) ? 'image' : 'other';

  const record = await MedicalRecord.create({
    patient: req.user._id,
    title: title || req.file.originalname,
    description,
    fileUrl: `/uploads/${req.file.filename}`,
    fileName: req.file.originalname,
    fileType,
    fileSize: req.file.size,
    mimeType: req.file.mimetype,
    category: category || 'other',
    tags: tags ? tags.split(',').map((t) => t.trim()) : [],
    doctorName,
    recordDate: recordDate ? new Date(recordDate) : new Date(),
  });

  res.status(201).json({ success: true, message: 'Record uploaded', record });
};

// @desc  Get all records for a patient
// @route GET /api/records/get
const getRecords = async (req, res) => {
  const { category, page = 1, limit = 20 } = req.query;
  const query = { patient: req.user._id };
  if (category) query.category = category;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await MedicalRecord.countDocuments(query);
  const records = await MedicalRecord.find(query)
    .populate('doctorRef', 'name')
    .sort({ recordDate: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  res.json({ success: true, records, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
};

// @desc  Delete a record
// @route DELETE /api/records/:id
const deleteRecord = async (req, res) => {
  const record = await MedicalRecord.findById(req.params.id);
  if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
  if (record.patient.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  // Delete file from disk
  const filePath = path.join(__dirname, '..', record.fileUrl);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  await record.deleteOne();
  res.json({ success: true, message: 'Record deleted' });
};

// @desc  Share record with a doctor (consent)
// @route PUT /api/records/:id/share
const shareRecord = async (req, res) => {
  const { doctorId, consent } = req.body;
  const record = await MedicalRecord.findById(req.params.id);
  if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
  if (record.patient.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  record.consentGranted = consent;
  if (consent && doctorId && !record.sharedWith.includes(doctorId)) {
    record.sharedWith.push(doctorId);
  }
  await record.save();
  res.json({ success: true, message: consent ? 'Record shared' : 'Sharing revoked', record });
};

module.exports = { uploadRecord, getRecords, deleteRecord, shareRecord };
