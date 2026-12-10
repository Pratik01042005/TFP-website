const fs = require('fs');
const path = require('path');
const store = require('../services/dataStore');

function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

async function getDashboard(req, res, next) {
  try {
    const today = getTodayStr();
    const [bookings, trials, enquiries, turfConfig, blockedSlots, content, todayActive] = await Promise.all([
      store.listBookings(),
      store.listTrialBookings(),
      store.listEnquiries(),
      store.getTurfConfig(),
      store.getBlockedSlots(),
      store.getSiteContent(),
      store.getBookingsForDate(today),
    ]);

    const confirmed = bookings.filter((b) => b.bookingStatus === 'confirmed' || b.bookingStatus === 'completed');
    const pendingPayments = bookings.filter((b) => b.paymentStatus === 'pending').length;
    const todayBookingsCount = bookings.filter((b) => b.date === today && b.bookingStatus !== 'cancelled').length;
    const totalRevenue = bookings
      .filter((b) => b.paymentStatus === 'paid')
      .reduce((acc, b) => acc + Number(b.totalAmount || 0), 0);

    const openHour = Number(turfConfig.openHour ?? 6);
    const closeHour = Number(turfConfig.closeHour ?? 22);
    const totalHoursToday = Math.max(0, closeHour - openHour);
    const occupiedToday = new Set();
    for (const b of todayActive) {
      for (const h of b.occupiedHours || []) occupiedToday.add(Number(h));
    }
    for (const blk of blockedSlots.filter((s) => s.date === today)) {
      occupiedToday.add(Number(blk.startHour));
    }
    const availableSlotsToday = Math.max(0, totalHoursToday - occupiedToday.size);

    return res.json({
      stats: {
        totalTrials: trials.length,
        pendingTrials: trials.filter((t) => t.status === 'pending').length,
        newEnquiries: enquiries.filter((e) => e.status === 'new').length,
        totalEnquiries: enquiries.length,
        totalBookings: bookings.length,
        confirmedBookings: confirmed.length,
        todayBookings: todayBookingsCount,
        revenue: totalRevenue,
        pendingPayments,
        availableSlotsToday,
      },
      trials,
      enquiries,
      turfConfig,
      blockedSlots,
      content,
    });
  } catch (err) {
    return next(err);
  }
}

async function getBookings(req, res, next) {
  try {
    const { search = '', date = '', status = '' } = req.query;
    const bookings = await store.listBookings({ search, date, status });
    return res.json({ bookings });
  } catch (err) {
    return next(err);
  }
}

async function updateBookingStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    const allowed = ['pending', 'confirmed', 'cancelled', 'completed'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid booking status' });
    }
    const updated = await store.updateBookingById(id, { bookingStatus: status });
    if (!updated) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    return res.json({ booking: updated });
  } catch (err) {
    return next(err);
  }
}

async function getTrials(req, res, next) {
  try {
    const { search = '', status = '' } = req.query;
    const trials = await store.listTrialBookings({ search, status });
    return res.json({ trials });
  } catch (err) {
    return next(err);
  }
}

async function updateTrialStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    const allowed = ['pending', 'confirmed', 'attended', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid trial status' });
    }
    const updated = await store.updateTrialStatus(id, status);
    if (!updated) {
      return res.status(404).json({ message: 'Trial booking not found' });
    }
    return res.json({ trial: updated });
  } catch (err) {
    return next(err);
  }
}

async function getEnquiries(req, res, next) {
  try {
    const enquiries = await store.listEnquiries();
    return res.json({ enquiries });
  } catch (err) {
    return next(err);
  }
}

async function updateEnquiryStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    const allowed = ['new', 'replied', 'archived'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid enquiry status' });
    }
    const updated = await store.updateEnquiryStatus(id, status);
    if (!updated) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    return res.json({ enquiry: updated });
  } catch (err) {
    return next(err);
  }
}

async function updateTurfConfig(req, res, next) {
  try {
    const updated = await store.updateTurfConfig(req.body || {});
    return res.json({ turfConfig: updated });
  } catch (err) {
    return next(err);
  }
}

async function createBlockedSlot(req, res, next) {
  try {
    const { date, startHour, reason } = req.body || {};
    if (!date || startHour === undefined) {
      return res.status(400).json({ message: 'Date and startHour are required' });
    }
    const created = await store.addBlockedSlot({ date, startHour, reason });
    return res.status(201).json({ blockedSlot: created });
  } catch (err) {
    return next(err);
  }
}

async function deleteBlockedSlot(req, res, next) {
  try {
    await store.removeBlockedSlot(req.params.id);
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
}

async function updateContentSection(req, res, next) {
  try {
    const { section } = req.params;
    const { data } = req.body || {};
    const content = await store.updateSiteContentSection(section, data);
    return res.json({ content });
  } catch (err) {
    return next(err);
  }
}

async function uploadPhoto(req, res, next) {
  try {
    const { filename = 'upload.jpg', dataUrl } = req.body || {};
    if (!dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ message: 'Image dataUrl is required' });
    }

    const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
    if (!match) {
      return res.status(400).json({ message: 'Only PNG, JPG, or WEBP images are supported' });
    }

    const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ message: 'Image exceeds 5MB upload limit' });
    }

    const uploadsDir = path.join(__dirname, '..', '..', 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const safeBase = String(filename)
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40) || 'photo';
    const outName = `${Date.now()}-${safeBase}.${ext}`;
    fs.writeFileSync(path.join(uploadsDir, outName), buffer);

    return res.status(201).json({ url: `/uploads/${outName}` });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboard,
  getBookings,
  updateBookingStatus,
  getTrials,
  updateTrialStatus,
  getEnquiries,
  updateEnquiryStatus,
  updateTurfConfig,
  createBlockedSlot,
  deleteBlockedSlot,
  updateContentSection,
  uploadPhoto,
};
