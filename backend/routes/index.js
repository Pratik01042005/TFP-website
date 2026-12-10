const express = require('express');
const authController = require('../controllers/authController');
const bookingController = require('../controllers/bookingController');
const paymentController = require('../controllers/paymentController');
const contentController = require('../controllers/contentController');
const academyController = require('../controllers/academyController');
const adminController = require('../controllers/adminController');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Health check
router.get('/health', (req, res) => {
  res.json({ ok: true, service: 'TFP Football Academy API', timestamp: new Date().toISOString() });
});

// Public site content & newsletter
router.get('/content', contentController.getContent);
router.post('/content/newsletter', contentController.subscribeNewsletter);

// Public Academy Trial Bookings & Parent Enquiries
router.post('/trials', academyController.submitTrialBooking);
router.post('/enquiries', academyController.submitEnquiry);

// Pitch slot availability & checkout
router.get('/bookings/availability', bookingController.getAvailability);
router.post('/bookings/create-order', bookingController.createBookingOrder);
router.get('/bookings/lookup/:bookingId', bookingController.lookupBooking);
router.post('/payments/verify', paymentController.verifyPayment);

// Admin authentication
router.post('/auth/login', authController.login);

// Protected Admin routes
router.get('/admin/dashboard', protect, requireAdmin, adminController.getDashboard);
router.get('/admin/bookings', protect, requireAdmin, adminController.getBookings);
router.patch('/admin/bookings/:id/status', protect, requireAdmin, adminController.updateBookingStatus);
router.get('/admin/trials', protect, requireAdmin, adminController.getTrials);
router.patch('/admin/trials/:id/status', protect, requireAdmin, adminController.updateTrialStatus);
router.get('/admin/enquiries', protect, requireAdmin, adminController.getEnquiries);
router.patch('/admin/enquiries/:id/status', protect, requireAdmin, adminController.updateEnquiryStatus);
router.put('/admin/turf-config', protect, requireAdmin, adminController.updateTurfConfig);
router.post('/admin/blocked-slots', protect, requireAdmin, adminController.createBlockedSlot);
router.delete('/admin/blocked-slots/:id', protect, requireAdmin, adminController.deleteBlockedSlot);
router.put('/admin/content/:section', protect, requireAdmin, adminController.updateContentSection);
router.post('/admin/upload', protect, requireAdmin, adminController.uploadPhoto);

module.exports = router;
