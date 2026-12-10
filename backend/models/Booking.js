const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, required: true, unique: true, index: true },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    startSlot: { type: String, required: true }, // HH:00
    startHour: { type: Number, required: true },
    duration: { type: Number, required: true, min: 1, max: 6 },
    occupiedHours: { type: [Number], required: true },
    planId: { type: String, required: true },
    planName: { type: String, required: true },
    dayType: { type: String, enum: ['weekday', 'weekend'], required: true },
    hourlyRate: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    customerName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    playersCount: { type: Number, required: true, min: 1, max: 30 },
    bookingStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

bookingSchema.index({ date: 1, bookingStatus: 1 });

module.exports = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
