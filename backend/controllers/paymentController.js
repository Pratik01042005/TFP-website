const crypto = require('crypto');
const store = require('../services/dataStore');
const razorpayService = require('../services/razorpayService');
const { sendBookingConfirmationEmail } = require('../services/emailService');

async function verifyPayment(req, res, next) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      simulateDemoPayment,
      simulateFailure,
    } = req.body || {};

    if (!razorpay_order_id) {
      return res.status(400).json({ message: 'Order ID is required' });
    }

    const booking = await store.findBookingByOrderId(razorpay_order_id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking order not found' });
    }

    if (simulateFailure) {
      const failed = await store.updateBookingByOrderId(razorpay_order_id, {
        paymentStatus: 'failed',
        bookingStatus: 'cancelled',
      });
      return res.status(402).json({
        verified: false,
        message: 'Payment was declined or cancelled.',
        booking: failed,
      });
    }

    let paymentId = razorpay_payment_id;
    let signature = razorpay_signature;

    // Only in local test/demo mode when real Razorpay keys are not configured
    if (simulateDemoPayment && razorpayService.isDemoMode()) {
      paymentId = `pay_demo_${crypto.randomBytes(6).toString('hex')}`;
      signature = razorpayService.generateSignature(razorpay_order_id, paymentId);
    }

    const isValid = razorpayService.verifySignature({
      orderId: razorpay_order_id,
      paymentId,
      signature,
    });

    if (!isValid) {
      await store.updateBookingByOrderId(razorpay_order_id, {
        paymentStatus: 'failed',
      });
      return res.status(400).json({
        verified: false,
        message: 'Payment signature verification failed on server.',
      });
    }

    const confirmed = await store.updateBookingByOrderId(razorpay_order_id, {
      bookingStatus: 'confirmed',
      paymentStatus: 'paid',
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
    });

    const emailResult = await sendBookingConfirmationEmail(confirmed);

    return res.json({
      verified: true,
      booking: confirmed,
      emailResult,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { verifyPayment };
