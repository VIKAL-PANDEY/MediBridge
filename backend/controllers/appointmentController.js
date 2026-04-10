const Appointment = require('../models/Appointment');
const DoctorProfile = require('../models/DoctorProfile');
const PatientProfile = require('../models/PatientProfile');
const Transaction = require('../models/Transaction');

// @desc  Create appointment
// @route POST /api/appointments/create
const createAppointment = async (req, res) => {
  const { doctorId, appointmentDate, slot, type, symptoms, consultationFee } = req.body;

  if (!doctorId || !appointmentDate || !slot) {
    return res.status(400).json({ success: false, message: 'Doctor, date and slot are required' });
  }

  const doctorProfile = await DoctorProfile.findOne({ userId: doctorId });
  if (!doctorProfile) return res.status(404).json({ success: false, message: 'Doctor not found' });

  const patientProfile = await PatientProfile.findOne({ userId: req.user._id });

  const appointment = await Appointment.create({
    patient: req.user._id,
    doctor: doctorId,
    doctorProfile: doctorProfile._id,
    patientProfile: patientProfile ? patientProfile._id : null,
    appointmentDate: new Date(appointmentDate),
    slot,
    type: type || 'video',
    symptoms,
    consultationFee: consultationFee || doctorProfile.consultationFee,
    status: 'pending',
    paymentStatus: 'pending',
  });

  const populated = await Appointment.findById(appointment._id)
    .populate('doctor', 'name email avatar')
    .populate('doctorProfile', 'specialization hospital location consultationFee')
    .populate('patient', 'name email');

  res.status(201).json({ success: true, message: 'Appointment requested', appointment: populated });
};

// @desc  Get appointments (patient sees own, doctor sees own)
// @route GET /api/appointments/get
const getAppointments = async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = {};

  if (req.user.role === 'patient') {
    query.patient = req.user._id;
  } else if (req.user.role === 'doctor') {
    query.doctor = req.user._id;
  }

  if (status) query.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Appointment.countDocuments(query);
  const appointments = await Appointment.find(query)
    .populate('doctor', 'name email avatar')
    .populate('doctorProfile', 'specialization hospital consultationFee isVerified')
    .populate('patient', 'name email phone')
    .populate('patientProfile', 'bloodGroup chronicConditions')
    .sort({ appointmentDate: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  res.json({ success: true, appointments, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
};

// @desc  Get single appointment
// @route GET /api/appointments/:id
const getAppointmentById = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate('doctor', 'name email avatar phone')
    .populate('doctorProfile', 'specialization hospital location consultationFee rating')
    .populate('patient', 'name email phone')
    .populate('patientProfile', 'bloodGroup allergies chronicConditions medicalHistory');

  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

  // Security: only involved parties
  const isInvolved =
    appointment.patient._id.toString() === req.user._id.toString() ||
    appointment.doctor._id.toString() === req.user._id.toString();
  if (!isInvolved && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  res.json({ success: true, appointment });
};

// @desc  Update appointment (status, notes, etc.)
// @route PUT /api/appointments/update/:id
const updateAppointment = async (req, res) => {
  const { status, notes, prescription, followUpDate, cancellationReason, rejectionReason } = req.body;
  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

  // Role-based update logic
  if (req.user.role === 'doctor') {
    if (appointment.doctor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not your appointment' });
    }
    if (status) appointment.status = status;
    if (notes) appointment.notes = notes;
    if (prescription) appointment.prescription = prescription;
    if (followUpDate) appointment.followUpDate = followUpDate;
    if (rejectionReason) appointment.rejectionReason = rejectionReason;

    // Update doctor earnings when completed
    if (status === 'completed') {
      await DoctorProfile.findOneAndUpdate(
        { userId: req.user._id },
        {
          $inc: { totalConsultations: 1, totalEarnings: appointment.consultationFee },
        }
      );
    }
  } else if (req.user.role === 'patient') {
    if (appointment.patient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not your appointment' });
    }
    if (status === 'cancelled') {
      appointment.status = 'cancelled';
      if (cancellationReason) appointment.cancellationReason = cancellationReason;
    }
  }

  await appointment.save();

  const updated = await Appointment.findById(appointment._id)
    .populate('doctor', 'name email')
    .populate('patient', 'name email');

  res.json({ success: true, message: 'Appointment updated', appointment: updated });
};

// @desc  Get upcoming appointments for dashboard
// @route GET /api/appointments/upcoming
const getUpcomingAppointments = async (req, res) => {
  const query = {
    status: { $in: ['pending', 'confirmed'] },
    appointmentDate: { $gte: new Date() },
  };

  if (req.user.role === 'patient') query.patient = req.user._id;
  else if (req.user.role === 'doctor') query.doctor = req.user._id;

  const appointments = await Appointment.find(query)
    .populate('doctor', 'name avatar')
    .populate('doctorProfile', 'specialization')
    .populate('patient', 'name avatar')
    .sort({ appointmentDate: 1 })
    .limit(5);

  res.json({ success: true, appointments });
};

module.exports = { createAppointment, getAppointments, getAppointmentById, updateAppointment, getUpcomingAppointments };
