const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');
const { ApiError, asyncHandler, sendSuccess, getPagination, escapeRegex } = require('../utils/helpers');

/**
 * @route  GET /api/admin/stats
 * @access Private (admin)
 */
exports.getDashboardStats = asyncHandler(async (req, res) => {
  const [patients, doctors, pendingDoctors, apptByStatus, revenue, bySpecialization] = await Promise.all([
    User.countDocuments({ role: 'patient' }),
    User.countDocuments({ role: 'doctor', 'doctorInfo.isApproved': true }),
    User.countDocuments({ role: 'doctor', 'doctorInfo.isApproved': false }),
    Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Appointment.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$fees' } } }]),
    User.aggregate([
      { $match: { role: 'doctor', 'doctorInfo.isApproved': true } },
      { $group: { _id: '$doctorInfo.specialization', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  const appointments = { pending: 0, confirmed: 0, completed: 0, cancelled: 0, rejected: 0 };
  apptByStatus.forEach((s) => (appointments[s._id] = s.count));

  return sendSuccess(res, 200, 'Dashboard stats fetched', {
    users: { patients, doctors, pendingDoctors },
    appointments: { ...appointments, total: Object.values(appointments).reduce((a, b) => a + b, 0) },
    revenue: revenue[0]?.total || 0,
    doctorsBySpecialization: bySpecialization.map((s) => ({ specialization: s._id, count: s.count })),
  });
});

/**
 * @route  GET /api/admin/users
 * @access Private (admin)
 * Query: role, search, status (active|blocked), approved (true|false, doctors only), page, limit
 */
exports.getUsers = asyncHandler(async (req, res) => {
  const { role, search, status, approved } = req.query;
  const { page, limit, skip } = getPagination(req.query);

  const filter = { _id: { $ne: req.user._id } };
  if (role) filter.role = role;
  if (status === 'active') filter.isActive = true;
  if (status === 'blocked') filter.isActive = false;
  if (approved === 'true' || approved === 'false') filter['doctorInfo.isApproved'] = approved === 'true';
  if (search) {
    const rx = { $regex: escapeRegex(search), $options: 'i' };
    filter.$or = [{ name: rx }, { email: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort('-createdAt').skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  return sendSuccess(res, 200, 'Users fetched', users, { page, limit, total, pages: Math.ceil(total / limit) });
});

/**
 * @route  PATCH /api/admin/users/:id/status
 * @access Private (admin)
 * Body: { isActive: boolean }
 */
exports.setUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'admin') throw new ApiError(400, 'Admin accounts cannot be blocked');

  user.isActive = Boolean(req.body.isActive);
  await user.save();
  return sendSuccess(res, 200, `User ${user.isActive ? 'unblocked' : 'blocked'}`, user);
});

/**
 * @route  DELETE /api/admin/users/:id
 * @access Private (admin)
 * Deletes the user and their appointments and reviews.
 */
exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'admin') throw new ApiError(400, 'Admin accounts cannot be deleted');

  const ref = user.role === 'doctor' ? { doctor: user._id } : { patient: user._id };
  const affectedDoctors = user.role === 'patient' ? await Review.find(ref).distinct('doctor') : [];

  await Promise.all([Appointment.deleteMany(ref), Review.deleteMany(ref), user.deleteOne()]);
  await Promise.all(affectedDoctors.map((d) => Review.updateDoctorRating(d)));

  return sendSuccess(res, 200, 'User deleted successfully');
});

/**
 * @route  GET /api/admin/doctors/pending
 * @access Private (admin)
 */
exports.getPendingDoctors = asyncHandler(async (req, res) => {
  const doctors = await User.find({ role: 'doctor', 'doctorInfo.isApproved': false }).sort('-createdAt');
  return sendSuccess(res, 200, 'Pending doctors fetched', doctors);
});

/**
 * @route  PATCH /api/admin/doctors/:id/approval
 * @access Private (admin)
 * Body: { isApproved: boolean }
 */
exports.setDoctorApproval = asyncHandler(async (req, res) => {
  const doctor = await User.findOne({ _id: req.params.id, role: 'doctor' });
  if (!doctor) throw new ApiError(404, 'Doctor not found');

  doctor.doctorInfo.isApproved = Boolean(req.body.isApproved);
  await doctor.save();
  return sendSuccess(res, 200, `Doctor ${doctor.doctorInfo.isApproved ? 'approved' : 'unapproved'}`, doctor);
});

/**
 * @route  GET /api/admin/appointments
 * @access Private (admin)
 * Query: status, date, page, limit
 */
exports.getAllAppointments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.date) filter.date = req.query.date;

  const [items, total] = await Promise.all([
    Appointment.find(filter)
      .populate('patient', 'name email')
      .populate('doctor', 'name doctorInfo.specialization')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
    Appointment.countDocuments(filter),
  ]);
  return sendSuccess(res, 200, 'Appointments fetched', items, { page, limit, total, pages: Math.ceil(total / limit) });
});

/**
 * @route  GET /api/admin/reviews
 * @access Private (admin)
 */
exports.getAllReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('patient', 'name')
    .populate('doctor', 'name')
    .sort('-createdAt')
    .limit(100);
  return sendSuccess(res, 200, 'Reviews fetched', reviews);
});

/**
 * @route  DELETE /api/admin/reviews/:id
 * @access Private (admin)
 */
exports.deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findOneAndDelete({ _id: req.params.id });
  if (!review) throw new ApiError(404, 'Review not found');
  await Appointment.findByIdAndUpdate(review.appointment, { isReviewed: false });
  return sendSuccess(res, 200, 'Review deleted');
});
