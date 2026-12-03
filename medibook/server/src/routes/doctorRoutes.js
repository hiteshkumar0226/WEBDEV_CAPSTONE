const router = require('express').Router();
const { body, param } = require('express-validator');
const ctrl = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/error');
const { SPECIALIZATIONS } = require('../models/User');

const idParam = [param('id').isMongoId().withMessage('Invalid doctor id'), validate];

// ----- Doctor-only routes (must be declared before /:id) -----
router.get('/me/profile', protect, authorize('doctor'), ctrl.getMyDoctorProfile);
router.get('/me/stats', protect, authorize('doctor'), ctrl.getMyStats);
router.put(
  '/me/profile',
  protect,
  authorize('doctor'),
  [
    body('specialization').optional().isIn(SPECIALIZATIONS),
    body('fees').optional().isFloat({ min: 0 }),
    body('experience').optional().isInt({ min: 0, max: 70 }),
    body('availableDays').optional().isArray(),
    body('availableDays.*').optional().isIn(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']),
    body('timeSlots').optional().isArray({ min: 1 }),
    body('timeSlots.*')
      .optional()
      .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
      .withMessage('Time slots must be in HH:mm format'),
  ],
  validate,
  ctrl.updateMyDoctorProfile
);

// ----- Public routes -----
router.get('/', ctrl.getDoctors);
router.get('/specializations', ctrl.getSpecializations);
router.get('/:id', idParam, ctrl.getDoctorById);
router.get('/:id/slots', idParam, ctrl.getAvailableSlots);
router.get('/:id/reviews', idParam, ctrl.getDoctorReviews);

module.exports = router;
