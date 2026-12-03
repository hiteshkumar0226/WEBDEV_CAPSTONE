const router = require('express').Router();
const { body, param } = require('express-validator');
const ctrl = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/error');

const idParam = param('id').isMongoId().withMessage('Invalid appointment id');

router.use(protect); // every appointment route requires login

// Patient
router.post(
  '/',
  authorize('patient'),
  [
    body('doctorId').isMongoId().withMessage('Valid doctorId is required'),
    body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('date must be YYYY-MM-DD'),
    body('timeSlot').matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('timeSlot must be HH:mm'),
    body('reason').optional().isLength({ max: 500 }),
  ],
  validate,
  ctrl.bookAppointment
);
router.get('/my', authorize('patient'), ctrl.getMyAppointments);

// Doctor
router.get('/doctor', authorize('doctor'), ctrl.getDoctorAppointments);
router.patch(
  '/:id/status',
  authorize('doctor'),
  [idParam, body('status').isIn(['confirmed', 'rejected', 'completed']).withMessage('Invalid status')],
  validate,
  ctrl.updateAppointmentStatus
);
router.patch(
  '/:id/prescription',
  authorize('doctor'),
  [idParam, body('prescription').trim().notEmpty().withMessage('Prescription is required').isLength({ max: 2000 })],
  validate,
  ctrl.addPrescription
);

// Shared
router.patch('/:id/cancel', authorize('patient', 'doctor', 'admin'), [idParam], validate, ctrl.cancelAppointment);
router.get('/:id', [idParam], validate, ctrl.getAppointmentById);

module.exports = router;
