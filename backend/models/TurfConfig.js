const mongoose = require('mongoose');

const turfConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    openHour: { type: Number, default: 6, min: 0, max: 22 },
    closeHour: { type: Number, default: 23, min: 1, max: 24 },
    peakStartHour: { type: Number, default: 18 },
    peakSurcharge: { type: Number, default: 0 },
    weekdayMultiplier: { type: Number, default: 1 },
    weekendMultiplier: { type: Number, default: 1.2 },
  },
  { timestamps: true }
);

module.exports = mongoose.models.TurfConfig || mongoose.model('TurfConfig', turfConfigSchema);
