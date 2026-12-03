const Review = require('../models/Review');
const Appointment = require('../models/Appointment');
const { ApiError, asyncHandler, sendSuccess } = require('../utils/helpers');

/**
 * @route  POST /api/reviews
 * @access Private (patient)
 * Body: { appointmentId, rating (1-5), comment }
 * A patient can review a doctor once per completed appointment.
 */
exports.createReview = asyncHandler(async (req, res) => {
  const { appointmentId, rating, comment } = req.body;

  const appt = await Appointment.findOne({ _id: appointmentId, patient: req.user._id });
  if (!appt) throw new ApiError(404, 'Appointment not found');
  if (appt.status !== 'completed') throw new ApiError(400, 'You can only review completed appointments');
  if (appt.isReviewed) throw new ApiError(409, 'You have already reviewed this appointment');

  const review = await Review.create({
    appointment: appt._id,
    patient: req.user._id,
    doctor: appt.doctor,
    rating,
    comment,
  });

  appt.isReviewed = true;
  await appt.save();

  return sendSuccess(res, 201, 'Thank you for your review', review);
});

/**
 * @route  GET /api/reviews/my
 * @access Private (patient)
 */
exports.getMyReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ patient: req.user._id }).populate('doctor', 'name doctorInfo.specialization').sort('-createdAt');
  return sendSuccess(res, 200, 'Reviews fetched', reviews);
});
