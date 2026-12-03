const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/error');
const { SPECIALIZATIONS } = require('../models/User');

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 60 }),
    body('email').trim().isEmail().withMessage('Valid email is required').trim(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['patient', 'doctor']).withMessage('Role must be patient or doctor'),
    body('phone').optional({ values: 'falsy' }).isMobilePhone('any').withMessage('Invalid phone number'),
    body('doctorInfo.specialization')
      .if(body('role').equals('doctor'))
      .isIn(SPECIALIZATIONS)
      .withMessage('Valid specialization is required for doctors'),
    body('doctorInfo.fees')
      .if(body('role').equals('doctor'))
      .isFloat({ min: 0 })
      .withMessage('Consultation fees must be a positive number'),
    body('doctorInfo.experience').optional().isInt({ min: 0, max: 70 }),
  ],
  validate,
  ctrl.register
);

router.post(
  '/login',
  [body('email').trim().isEmail().withMessage('Valid email is required').trim(), body('password').notEmpty()],
  validate,
  ctrl.login
);

router.get('/me', protect, ctrl.getMe);

router.put(
  '/me',
  protect,
  [
    body('name').optional().trim().notEmpty().isLength({ max: 60 }),
    body('phone').optional({ values: 'falsy' }).isMobilePhone('any'),
    body('gender').optional().isIn(['male', 'female', 'other', '']),
    body('dateOfBirth').optional({ values: 'falsy' }).isISO8601(),
  ],
  validate,
  ctrl.updateMe
);

router.put(
  '/change-password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  validate,
  ctrl.changePassword
);

module.exports = router;
