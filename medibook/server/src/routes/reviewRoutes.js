const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/error');

router.post(
  '/',
  protect,
  authorize('patient'),
  [
    body('appointmentId').isMongoId().withMessage('Valid appointmentId is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().isLength({ max: 500 }),
  ],
  validate,
  ctrl.createReview
);
router.get('/my', protect, authorize('patient'), ctrl.getMyReviews);

module.exports = router;
