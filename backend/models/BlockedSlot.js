const mongoose = require('mongoose');

const blockedSlotSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    startHour: { type: Number, required: true },
    reason: { type: String, default: 'Maintenance / Reserved' },
  },
  { timestamps: true }
);

blockedSlotSchema.index({ date: 1, startHour: 1 }, { unique: true });

module.exports = mongoose.models.BlockedSlot || mongoose.model('BlockedSlot', blockedSlotSchema);
