const router = require('express').Router();
const { body, param } = require('express-validator');
const ctrl = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/error');

const idParam = param('id').isMongoId().withMessage('Invalid id');

// Every admin route requires a logged-in admin
router.use(protect, authorize('admin'));

router.get('/stats', ctrl.getDashboardStats);

router.get('/users', ctrl.getUsers);
router.patch('/users/:id/status', [idParam, body('isActive').isBoolean()], validate, ctrl.setUserStatus);
router.delete('/users/:id', [idParam], validate, ctrl.deleteUser);

router.get('/doctors/pending', ctrl.getPendingDoctors);
router.patch('/doctors/:id/approval', [idParam, body('isApproved').isBoolean()], validate, ctrl.setDoctorApproval);

router.get('/appointments', ctrl.getAllAppointments);

router.get('/reviews', ctrl.getAllReviews);
router.delete('/reviews/:id', [idParam], validate, ctrl.deleteReview);

module.exports = router;
