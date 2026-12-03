const Appointment = require('../models/Appointment');
const User = require('../models/User');
const { ApiError, asyncHandler, sendSuccess, getPagination } = require('../utils/helpers');
const { DAY_NAMES } = require('./doctorController');

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const populateBoth = (q) =>
  q
    .populate('patient', 'name email phone gender dateOfBirth')
    .populate('doctor', 'name email phone doctorInfo.specialization doctorInfo.fees doctorInfo.clinicAddress');

/**
 * @route  POST /api/appointments
 * @access Private (patient)
 * Body: { doctorId, date: "YYYY-MM-DD", timeSlot: "HH:mm", reason }
 */
exports.bookAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, timeSlot, reason } = req.body;

  const doctor = await User.findOne({
    _id: doctorId,
    role: 'doctor',
    isActive: true,
    'doctorInfo.isApproved': true,
  });
  if (!doctor) throw new ApiError(404, 'Doctor not found or not available for booking');

  if (date < todayStr()) throw new ApiError(400, 'Cannot book an appointment in the past');

  const day = DAY_NAMES[new Date(`${date}T00:00:00`).getDay()];
  if (!doctor.doctorInfo.availableDays.includes(day)) {
    throw new ApiError(400, `Doctor is not available on ${day}`);
  }
  if (!doctor.doctorInfo.timeSlots.includes(timeSlot)) {
    throw new ApiError(400, 'Selected time slot is not offered by this doctor');
  }

  const clash = await Appointment.findOne({
    doctor: doctorId,
    date,
    timeSlot,
    status: { $in: ['pending', 'confirmed', 'completed'] },
  });
  if (clash) throw new ApiError(409, 'This slot is already booked. Please choose another.');

  const mine = await Appointment.findOne({
    patient: req.user._id,
    date,
    timeSlot,
    status: { $in: ['pending', 'confirmed'] },
  });
  if (mine) throw new ApiError(409, 'You already have another appointment at this time');

  const appointment = await Appointment.create({
    patient: req.user._id,
    doctor: doctorId,
    date,
    timeSlot,
    reason,
    fees: doctor.doctorInfo.fees,
  });

  return sendSuccess(res, 201, 'Appointment booked successfully', {
    _id: appointment._id,
    appointmentId: appointment.appointmentId,
    doctor: doctor.name,
    date: appointment.date,
    timeSlot: appointment.timeSlot,
    fees: appointment.fees,
    status: appointment.status,
  });
});

/**
 * @route  GET /api/appointments/my
 * @access Private (patient)
 * Query: status, page, limit
 */
exports.getMyAppointments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { patient: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const [items, total] = await Promise.all([
    populateBoth(Appointment.find(filter)).sort({ date: -1, timeSlot: -1 }).skip(skip).limit(limit),
    Appointment.countDocuments(filter),
  ]);
  return sendSuccess(res, 200, 'Appointments fetched', items, { page, limit, total, pages: Math.ceil(total / limit) });
});

/**
 * @route  GET /api/appointments/doctor
 * @access Private (doctor)
 * Query: status, date, page, limit
 */
exports.getDoctorAppointments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { doctor: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.date) filter.date = req.query.date;

  const [items, total] = await Promise.all([
    populateBoth(Appointment.find(filter)).sort({ date: 1, timeSlot: 1 }).skip(skip).limit(limit),
    Appointment.countDocuments(filter),
  ]);
  return sendSuccess(res, 200, 'Appointments fetched', items, { page, limit, total, pages: Math.ceil(total / limit) });
});

/**
 * @route  GET /api/appointments/:id
 * @access Private (the patient, the doctor of that appointment, or admin)
 */
exports.getAppointmentById = asyncHandler(async (req, res) => {
  const appt = await populateBoth(Appointment.findById(req.params.id));
  if (!appt) throw new ApiError(404, 'Appointment not found');

  const uid = req.user._id.toString();
  const allowed =
    req.user.role === 'admin' || appt.patient._id.toString() === uid || appt.doctor._id.toString() === uid;
  if (!allowed) throw new ApiError(403, 'You are not allowed to view this appointment');

  return sendSuccess(res, 200, 'Appointment fetched', appt);
});

/**
 * @route  PATCH /api/appointments/:id/cancel
 * @access Private (patient who booked it, or the doctor)
 */
exports.cancelAppointment = asyncHandler(async (req, res) => {
  const appt = await Appointment.findById(req.params.id);
  if (!appt) throw new ApiError(404, 'Appointment not found');

  const uid = req.user._id.toString();
  const isOwner = appt.patient.toString() === uid || appt.doctor.toString() === uid;
  if (!isOwner && req.user.role !== 'admin') throw new ApiError(403, 'Not allowed to cancel this appointment');

  if (!['pending', 'confirmed'].includes(appt.status)) {
    throw new ApiError(400, `Cannot cancel an appointment that is ${appt.status}`);
  }

  appt.status = 'cancelled';
  appt.cancelledBy = req.user.role;
  await appt.save();
  return sendSuccess(res, 200, 'Appointment cancelled', appt);
});

// Allowed status transitions for a doctor
const TRANSITIONS = {
  pending: ['confirmed', 'rejected'],
  confirmed: ['completed'],
};

/**
 * @route  PATCH /api/appointments/:id/status
 * @access Private (doctor of the appointment)
 * Body: { status: "confirmed" | "rejected" | "completed", doctorNotes? }
 */
exports.updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status, doctorNotes } = req.body;
  const appt = await Appointment.findOne({ _id: req.params.id, doctor: req.user._id });
  if (!appt) throw new ApiError(404, 'Appointment not found');

  const allowedNext = TRANSITIONS[appt.status] || [];
  if (!allowedNext.includes(status)) {
    throw new ApiError(400, `Cannot change status from '${appt.status}' to '${status}'`);
  }

  appt.status = status;
  if (doctorNotes !== undefined) appt.doctorNotes = doctorNotes;
  await appt.save();
  return sendSuccess(res, 200, `Appointment ${status}`, appt);
});

/**
 * @route  PATCH /api/appointments/:id/prescription
 * @access Private (doctor of the appointment)
 * Body: { prescription, doctorNotes? }
 */
exports.addPrescription = asyncHandler(async (req, res) => {
  const { prescription, doctorNotes } = req.body;
  const appt = await Appointment.findOne({ _id: req.params.id, doctor: req.user._id });
  if (!appt) throw new ApiError(404, 'Appointment not found');
  if (!['confirmed', 'completed'].includes(appt.status)) {
    throw new ApiError(400, 'Prescription can only be added to confirmed or completed appointments');
  }

  appt.prescription = prescription;
  if (doctorNotes !== undefined) appt.doctorNotes = doctorNotes;
  await appt.save();
  return sendSuccess(res, 200, 'Prescription saved', appt);
});
