const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { isMongoReady } = require('../config/db');
const Booking = require('../models/Booking');
const TrialBooking = require('../models/TrialBooking');
const Enquiry = require('../models/Enquiry');
const TurfConfig = require('../models/TurfConfig');
const BlockedSlot = require('../models/BlockedSlot');
const SiteContent = require('../models/SiteContent');
const Newsletter = require('../models/Newsletter');
const { DEFAULT_CONTENT, DEFAULT_TURF_CONFIG } = require('../utils/defaultContent');

const DATA_DIR = path.join(__dirname, '..', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function createInitialStore() {
  return {
    bookings: [],
    trials: [],
    enquiries: [],
    blockedSlots: [],
    turfConfig: { ...DEFAULT_TURF_CONFIG },
    siteContent: { ...DEFAULT_CONTENT },
    newsletters: [],
  };
}

function ensureJsonStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(createInitialStore(), null, 2), 'utf8');
  }
}

function readJson() {
  ensureJsonStore();
  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    return { ...createInitialStore(), ...parsed };
  } catch {
    return createInitialStore();
  }
}

function writeJson(data) {
  ensureJsonStore();
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

async function getSiteContent() {
  if (isMongoReady()) {
    let doc = await SiteContent.findOne({ key: 'main' }).lean();
    if (!doc) {
      doc = await SiteContent.create({ key: 'main', ...DEFAULT_CONTENT });
      doc = doc.toObject();
    }
    return { ...DEFAULT_CONTENT, ...doc };
  }
  const store = readJson();
  return { ...DEFAULT_CONTENT, ...(store.siteContent || {}) };
}

async function updateSiteContentSection(section, data) {
  const allowed = [
    'brand',
    'about',
    'programmes',
    'owner',
    'coaches',
    'achievements',
    'videos',
    'locations',
    'features',
    'amenities',
    'gallery',
    'pricingPlans',
    'reviews',
    'stats',
    'faqs',
    'contact',
  ];
  if (!allowed.includes(section)) {
    throw new Error(`Invalid content section: ${section}`);
  }
  if (isMongoReady()) {
    const updated = await SiteContent.findOneAndUpdate(
      { key: 'main' },
      { $set: { [section]: data } },
      { upsert: true, new: true }
    ).lean();
    return updated;
  }
  const store = readJson();
  store.siteContent = { ...(store.siteContent || DEFAULT_CONTENT), [section]: data };
  writeJson(store);
  return store.siteContent;
}

async function getTurfConfig() {
  if (isMongoReady()) {
    let doc = await TurfConfig.findOne({ key: 'default' }).lean();
    if (!doc) {
      doc = await TurfConfig.create(DEFAULT_TURF_CONFIG);
      doc = doc.toObject();
    }
    return doc;
  }
  const store = readJson();
  return { ...DEFAULT_TURF_CONFIG, ...(store.turfConfig || {}) };
}

async function updateTurfConfig(updates) {
  const clean = {
    openHour: Number(updates.openHour ?? 6),
    closeHour: Number(updates.closeHour ?? 22),
    peakStartHour: Number(updates.peakStartHour ?? 18),
    peakSurcharge: Number(updates.peakSurcharge ?? 0),
    weekdayMultiplier: Number(updates.weekdayMultiplier ?? 1),
    weekendMultiplier: Number(updates.weekendMultiplier ?? 1.2),
  };
  if (isMongoReady()) {
    return TurfConfig.findOneAndUpdate({ key: 'default' }, { $set: clean }, { upsert: true, new: true }).lean();
  }
  const store = readJson();
  store.turfConfig = { ...DEFAULT_TURF_CONFIG, ...store.turfConfig, ...clean };
  writeJson(store);
  return store.turfConfig;
}

async function getBookingsForDate(date) {
  const cutoff = new Date(Date.now() - 15 * 60 * 1000);
  if (isMongoReady()) {
    return Booking.find({
      date,
      bookingStatus: { $in: ['confirmed', 'pending'] },
      $or: [{ paymentStatus: 'paid' }, { createdAt: { $gte: cutoff } }],
    }).lean();
  }
  const store = readJson();
  return (store.bookings || []).filter((b) => {
    if (b.date !== date) return false;
    if (!['confirmed', 'pending'].includes(b.bookingStatus)) return false;
    if (b.paymentStatus === 'paid') return true;
    return new Date(b.createdAt).getTime() >= cutoff.getTime();
  });
}

async function getBlockedSlots(date = null) {
  if (isMongoReady()) {
    const query = date ? { date } : {};
    return BlockedSlot.find(query).sort({ date: 1, startHour: 1 }).lean();
  }
  const store = readJson();
  const list = store.blockedSlots || [];
  return date ? list.filter((s) => s.date === date) : list;
}

async function addBlockedSlot({ date, startHour, reason }) {
  const hour = Number(startHour);
  if (isMongoReady()) {
    return BlockedSlot.findOneAndUpdate(
      { date, startHour: hour },
      { $set: { date, startHour: hour, reason: reason || 'Blocked by Admin' } },
      { upsert: true, new: true }
    ).lean();
  }
  const store = readJson();
  const existingIdx = store.blockedSlots.findIndex((s) => s.date === date && Number(s.startHour) === hour);
  const item = {
    _id: crypto.randomUUID(),
    date,
    startHour: hour,
    reason: reason || 'Blocked by Admin',
    createdAt: new Date().toISOString(),
  };
  if (existingIdx >= 0) {
    store.blockedSlots[existingIdx] = { ...store.blockedSlots[existingIdx], ...item, _id: store.blockedSlots[existingIdx]._id };
  } else {
    store.blockedSlots.push(item);
  }
  writeJson(store);
  return item;
}

async function removeBlockedSlot(id) {
  if (isMongoReady()) {
    return BlockedSlot.findByIdAndDelete(id).lean();
  }
  const store = readJson();
  store.blockedSlots = store.blockedSlots.filter((s) => String(s._id) !== String(id));
  writeJson(store);
  return { deleted: true };
}

async function createBooking(doc) {
  if (isMongoReady()) {
    const created = await Booking.create(doc);
    return created.toObject();
  }
  const store = readJson();
  const item = {
    _id: crypto.randomUUID(),
    ...doc,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  store.bookings.unshift(item);
  writeJson(store);
  return item;
}

async function findBookingByOrderId(orderId) {
  if (isMongoReady()) {
    return Booking.findOne({ razorpayOrderId: orderId }).lean();
  }
  const store = readJson();
  return store.bookings.find((b) => b.razorpayOrderId === orderId) || null;
}

async function findBookingByCode(bookingId) {
  if (isMongoReady()) {
    return Booking.findOne({ bookingId }).lean();
  }
  const store = readJson();
  return store.bookings.find((b) => b.bookingId === bookingId) || null;
}

async function updateBookingByOrderId(orderId, updates) {
  if (isMongoReady()) {
    return Booking.findOneAndUpdate({ razorpayOrderId: orderId }, { $set: updates }, { new: true }).lean();
  }
  const store = readJson();
  const idx = store.bookings.findIndex((b) => b.razorpayOrderId === orderId);
  if (idx === -1) return null;
  store.bookings[idx] = { ...store.bookings[idx], ...updates, updatedAt: new Date().toISOString() };
  writeJson(store);
  return store.bookings[idx];
}

async function updateBookingById(id, updates) {
  if (isMongoReady()) {
    return Booking.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
  }
  const store = readJson();
  const idx = store.bookings.findIndex((b) => String(b._id) === String(id) || b.bookingId === id);
  if (idx === -1) return null;
  store.bookings[idx] = { ...store.bookings[idx], ...updates, updatedAt: new Date().toISOString() };
  writeJson(store);
  return store.bookings[idx];
}

async function listBookings({ search = '', date = '', status = '' } = {}) {
  if (isMongoReady()) {
    const query = {};
    if (date) query.date = date;
    if (status) query.bookingStatus = status;
    if (search) {
      const rx = new RegExp(search, 'i');
      query.$or = [{ bookingId: rx }, { customerName: rx }, { mobile: rx }, { email: rx }];
    }
    return Booking.find(query).sort({ createdAt: -1 }).lean();
  }
  const store = readJson();
  return (store.bookings || []).filter((b) => {
    if (date && b.date !== date) return false;
    if (status && b.bookingStatus !== status) return false;
    if (search) {
      const q = search.toLowerCase();
      const match =
        (b.bookingId || '').toLowerCase().includes(q) ||
        (b.customerName || '').toLowerCase().includes(q) ||
        (b.mobile || '').toLowerCase().includes(q) ||
        (b.email || '').toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });
}

// Trial Bookings (Parents booking a child's academy trial)
async function createTrialBooking(doc) {
  if (isMongoReady()) {
    const created = await TrialBooking.create(doc);
    return created.toObject();
  }
  const store = readJson();
  const item = {
    _id: crypto.randomUUID(),
    ...doc,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  store.trials.unshift(item);
  writeJson(store);
  return item;
}

async function listTrialBookings({ search = '', status = '' } = {}) {
  if (isMongoReady()) {
    const query = {};
    if (status) query.status = status;
    if (search) {
      const rx = new RegExp(search, 'i');
      query.$or = [{ trialId: rx }, { parentName: rx }, { playerName: rx }, { mobile: rx }, { email: rx }];
    }
    return TrialBooking.find(query).sort({ createdAt: -1 }).lean();
  }
  const store = readJson();
  return (store.trials || []).filter((t) => {
    if (status && t.status !== status) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        (t.trialId || '').toLowerCase().includes(q) ||
        (t.parentName || '').toLowerCase().includes(q) ||
        (t.playerName || '').toLowerCase().includes(q) ||
        (t.mobile || '').toLowerCase().includes(q) ||
        (t.email || '').toLowerCase().includes(q)
      );
    }
    return true;
  });
}

async function updateTrialStatus(id, status) {
  if (isMongoReady()) {
    return TrialBooking.findByIdAndUpdate(id, { $set: { status } }, { new: true }).lean();
  }
  const store = readJson();
  const idx = store.trials.findIndex((t) => String(t._id) === String(id) || t.trialId === id);
  if (idx === -1) return null;
  store.trials[idx] = { ...store.trials[idx], status, updatedAt: new Date().toISOString() };
  writeJson(store);
  return store.trials[idx];
}

// Parent Enquiries
async function createEnquiry(doc) {
  if (isMongoReady()) {
    const created = await Enquiry.create(doc);
    return created.toObject();
  }
  const store = readJson();
  const item = {
    _id: crypto.randomUUID(),
    ...doc,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  store.enquiries.unshift(item);
  writeJson(store);
  return item;
}

async function listEnquiries() {
  if (isMongoReady()) {
    return Enquiry.find().sort({ createdAt: -1 }).lean();
  }
  const store = readJson();
  return store.enquiries || [];
}

async function updateEnquiryStatus(id, status) {
  if (isMongoReady()) {
    return Enquiry.findByIdAndUpdate(id, { $set: { status } }, { new: true }).lean();
  }
  const store = readJson();
  const idx = store.enquiries.findIndex((e) => String(e._id) === String(id) || e.enquiryId === id);
  if (idx === -1) return null;
  store.enquiries[idx] = { ...store.enquiries[idx], status, updatedAt: new Date().toISOString() };
  writeJson(store);
  return store.enquiries[idx];
}

async function addNewsletterEmail(email) {
  const clean = email.trim().toLowerCase();
  if (isMongoReady()) {
    return Newsletter.findOneAndUpdate({ email: clean }, { $set: { email: clean } }, { upsert: true, new: true }).lean();
  }
  const store = readJson();
  if (!store.newsletters.includes(clean)) {
    store.newsletters.push(clean);
    writeJson(store);
  }
  return { email: clean };
}

module.exports = {
  getSiteContent,
  updateSiteContentSection,
  getTurfConfig,
  updateTurfConfig,
  getBookingsForDate,
  getBlockedSlots,
  addBlockedSlot,
  removeBlockedSlot,
  createBooking,
  findBookingByOrderId,
  findBookingByCode,
  updateBookingByOrderId,
  updateBookingById,
  listBookings,
  createTrialBooking,
  listTrialBookings,
  updateTrialStatus,
  createEnquiry,
  listEnquiries,
  updateEnquiryStatus,
  addNewsletterEmail,
};
