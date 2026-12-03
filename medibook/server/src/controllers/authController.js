const User = require('../models/User');
const { ApiError, asyncHandler, generateToken, sendSuccess } = require('../utils/helpers');

const DOCTOR_FIELDS = [
  'specialization',
  'qualification',
  'experience',
  'fees',
  'about',
  'clinicAddress',
  'availableDays',
  'timeSlots',
];

const pick = (obj = {}, keys) =>
  keys.reduce((acc, k) => (obj[k] !== undefined ? { ...acc, [k]: obj[k] } : acc), {});

/**
 * @route  POST /api/auth/register
 * @access Public
 * Patients are active immediately. Doctors are created with isApproved=false
 * and must be approved by an admin before they appear in search results.
 */
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'patient', phone, gender } = req.body;

  if (!['patient', 'doctor'].includes(role)) {
    throw new ApiError(400, 'You can only register as a patient or a doctor');
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new ApiError(409, 'An account with this email already exists');

  const data = { name, email, password, role, phone, gender };
  if (role === 'doctor') {
    data.doctorInfo = { ...pick(req.body.doctorInfo, DOCTOR_FIELDS), isApproved: false };
  }

  const user = await User.create(data);
  const token = generateToken(user);

  return sendSuccess(
    res,
    201,
    role === 'doctor'
      ? 'Doctor registered successfully. Your profile is pending admin approval.'
      : 'Registration successful',
    { token, user }
  );
});

/**
 * @route  POST /api/auth/login
 * @access Public
 */
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) throw new ApiError(403, 'Your account has been blocked. Contact the admin.');

  const token = generateToken(user);
  user.password = undefined;
  return sendSuccess(res, 200, 'Login successful', { token, user });
});

/**
 * @route  GET /api/auth/me
 * @access Private (any logged-in user)
 */
exports.getMe = asyncHandler(async (req, res) => sendSuccess(res, 200, 'Profile fetched', req.user));

/**
 * @route  PUT /api/auth/me
 * @access Private (any logged-in user)
 * Updates common profile fields. Doctors use PUT /api/doctors/me/profile for professional details.
 */
exports.updateMe = asyncHandler(async (req, res) => {
  const updates = pick(req.body, ['name', 'phone', 'gender', 'dateOfBirth', 'address']);
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  return sendSuccess(res, 200, 'Profile updated successfully', user);
});

/**
 * @route  PUT /api/auth/change-password
 * @access Private (any logged-in user)
 */
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  return sendSuccess(res, 200, 'Password changed successfully');
});

exports.DOCTOR_FIELDS = DOCTOR_FIELDS;
exports.pick = pick;
