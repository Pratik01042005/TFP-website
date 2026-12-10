const mongoose = require('mongoose');

const siteContentSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    brand: { type: Object, default: {} },
    about: { type: Object, default: {} },
    programmes: { type: Array, default: [] },
    owner: { type: Object, default: {} },
    coaches: { type: Array, default: [] },
    achievements: { type: Array, default: [] },
    videos: { type: Array, default: [] },
    locations: { type: Array, default: [] },
    features: { type: Array, default: [] },
    amenities: { type: Array, default: [] },
    gallery: { type: Array, default: [] },
    pricingPlans: { type: Array, default: [] },
    reviews: { type: Array, default: [] },
    stats: { type: Array, default: [] },
    faqs: { type: Array, default: [] },
    contact: { type: Object, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.models.SiteContent || mongoose.model('SiteContent', siteContentSchema);
