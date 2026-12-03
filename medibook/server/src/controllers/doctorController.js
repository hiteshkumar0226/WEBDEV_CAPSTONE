const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');
const { SPECIALIZATIONS } = require('../models/User');
const { ApiError, asyncHandler, sendSuccess, getPagination, escapeRegex } = require('../utils/helpers');
const { DOCTOR_FIELDS, pick } = require('./authController');

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const publicDoctorFilter = { role: 'doctor', isActive: true, 'doctorInfo.isApproved': true };
const PUBLIC_FIELDS = 'name email phone gender doctorInfo createdAt';

/**
 * @route  GET /api/doctors
 * @access Public
 * Query: search, specialization, minFees, maxFees, sort (fees|-fees|rating|experience), page, limit
 */
exports.getDoctors = asyncHandler(async (req, res) => {
  const { search, specialization, minFees, maxFees, sort = '-rating' } = req.query;
  const { page, limit, skip } = getPagination(req.query);

  const filter = { ...publicDoctorFilter };
  if (search) filter.name = { $regex: escapeRegex(search), $options: 'i' };
  if (specialization) filter['doctorInfo.specialization'] = specialization;
  if (minFees || maxFees) {
    filter['doctorInfo.fees'] = {};
    if (minFees) filter['doctorInfo.fees'].$gte = Number(minFees);
    if (maxFees) filter['doctorInfo.fees'].$lte = Number(maxFees);
  }

  const sortMap = {
    fees: { 'doctorInfo.fees': 1 },
    '-fees': { 'doctorInfo.fees': -1 },
    rating: { 'doctorInfo.rating': 1 },
    '-rating': { 'doctorInfo.rating': -1 },
    experience: { 'doctorInfo.experience': -1 },
    name: { name: 1 },
  };

  const [doctors, total] = await Promise.all([
    User.find(filter).select(PUBLIC_FIELDS).sort(sortMap[sort] || sortMap['-rating']).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return sendSuccess(res, 200, 'Doctors fetched', doctors, {
    page,
    limit,
    total,
    pages: Math.ceil(total / limit),
  });
});

/**
 * @route  GET /api/doctors/specializations
 * @access Public
 */
exports.getSpecializations = asyncHandler(async (req, res) =>
  sendSuccess(res, 200, 'Specializations fetched', SPECIALIZATIONS)
);

/**
 * @route  GET /api/doctors/:id
 * @access Public
 */
exports.getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await User.findOne({ _id: req.params.id, ...publicDoctorFilter }).select(PUBLIC_FIELDS);
  if (!doctor) throw new ApiError(404, 'Doctor not found');
  return sendSuccess(res, 200, 'Doctor fetched', doctor);
});

/**
 * @route  GET /api/doctors/:id/slots?date=YYYY-MM-DD
 * @access Public
 * Returns every slot for that date with an "available" flag.
 */
exports.getAvailableSlots = asyncHandler(async (req, res) => {
  const { date } = req.query;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new ApiError(400, 'date query (YYYY-MM-DD) is required');

  const doctor = await User.findOne({ _id: req.params.id, ...publicDoctorFilter });
  if (!doctor) throw new ApiError(404, 'Doctor not found');

  const day = DAY_NAMES[new Date(`${date}T00:00:00`).getDay()];
  if (!doctor.doctorInfo.availableDays.includes(day)) {
    return sendSuccess(res, 200, `Doctor is not available on ${day}`, { date, day, slots: [] });
  }

  const booked = await Appointment.find({
    doctor: doctor._id,
    date,
    status: { $in: ['pending', 'confirmed', 'completed'] },
  }).distinct('timeSlot');

  const slots = doctor.doctorInfo.timeSlots.map((time) => ({ time, available: !booked.includes(time) }));
  return sendSuccess(res, 200, 'Slots fetched', { date, day, slots });
});

/**
 * @route  GET /api/doctors/me/profile
 * @access Private (doctor)
 */
exports.getMyDoctorProfile = asyncHandler(async (req, res) =>
  sendSuccess(res, 200, 'Doctor profile fetched', req.user)
);

/**
 * @route  PUT /api/doctors/me/profile
 * @access Private (doctor)
 */
exports.updateMyDoctorProfile = asyncHandler(async (req, res) => {
  const updates = pick(req.body, DOCTOR_FIELDS);
  const doctor = req.user;
  doctor.doctorInfo = { ...doctor.doctorInfo.toObject(), ...updates };
  await doctor.save();
  return sendSuccess(res, 200, 'Doctor profile updated', doctor);
});

/**
 * @route  GET /api/doctors/me/stats
 * @access Private (doctor)
 */
exports.getMyStats = asyncHandler(async (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const [byStatus, todayCount, earnings] = await Promise.all([
    Appointment.aggregate([{ $match: { doctor: req.user._id } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Appointment.countDocuments({ doctor: req.user._id, date: today, status: { $in: ['pending', 'confirmed'] } }),
    Appointment.aggregate([
      { $match: { doctor: req.user._id, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$fees' } } },
    ]),
  ]);

  const counts = { pending: 0, confirmed: 0, completed: 0, cancelled: 0, rejected: 0 };
  byStatus.forEach((s) => (counts[s._id] = s.count));

  return sendSuccess(res, 200, 'Stats fetched', {
    ...counts,
    total: Object.values(counts).reduce((a, b) => a + b, 0),
    today: todayCount,
    earnings: earnings[0]?.total || 0,
    rating: req.user.doctorInfo.rating,
    numReviews: req.user.doctorInfo.numReviews,
  });
});

/**
 * @route  GET /api/doctors/:id/reviews
 * @access Public
 */
exports.getDoctorReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ doctor: req.params.id })
    .populate('patient', 'name')
    .sort('-createdAt')
    .limit(50);
  return sendSuccess(res, 200, 'Reviews fetched', reviews);
});

exports.DAY_NAMES = DAY_NAMES;
