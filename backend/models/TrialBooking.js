const mongoose = require('mongoose');

const trialBookingSchema = new mongoose.Schema(
  {
    trialId: { type: String, required: true, unique: true, index: true },
    parentName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    playerName: { type: String, required: true, trim: true },
    playerAge: { type: Number, required: true, min: 4, max: 25 },
    programmeId: { type: String, required: true },
    programmeName: { type: String, required: true },
    locationName: { type: String, required: true },
    preferredDate: { type: String, required: true },
    preferredSession: { type: String, default: 'Evening Session' },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'attended', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.TrialBooking || mongoose.model('TrialBooking', trialBookingSchema);
