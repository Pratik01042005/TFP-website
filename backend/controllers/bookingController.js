const crypto = require('crypto');
const store = require('../services/dataStore');
const razorpayService = require('../services/razorpayService');

function isWeekendDate(dateStr) {
  const [y, m, d] = String(dateStr).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay();
  return day === 0 || day === 6;
}

function formatHour12(hr) {
  const period = hr >= 12 ? 'PM' : 'AM';
  const norm = hr % 12 === 0 ? 12 : hr % 12;
  return `${String(norm).padStart(2, '0')}:00 ${period}`;
}

function calculateDynamicPricing({ plan, dayType, startHour, duration, config }) {
  const baseHourly =
    dayType === 'weekend'
      ? Number(plan.weekendPrice ?? plan.weekdayPrice ?? 1500)
      : Number(plan.weekdayPrice ?? 1000);
  const surcharge = startHour >= Number(config.peakStartHour ?? 18) ? Number(config.peakSurcharge ?? 0) : 0;
  const hourlyRate = baseHourly + surcharge;
  const totalAmount = hourlyRate * Number(duration);
  return { hourlyRate, totalAmount };
}

async function getAvailability(req, res, next) {
  try {
    const { date, duration = 1, planId = 'team' } = req.query;
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'Valid YYYY-MM-DD date is required' });
    }

    const dur = Math.min(Math.max(Number(duration) || 1, 1), 6);
    const [config, content, activeBookings, blockedSlots] = await Promise.all([
      store.getTurfConfig(),
      store.getSiteContent(),
      store.getBookingsForDate(date),
      store.getBlockedSlots(date),
    ]);

    const openHour = Number(config.openHour ?? 6);
    const closeHour = Number(config.closeHour ?? 23);
    const dayType = isWeekendDate(date) ? 'weekend' : 'weekday';
    const plans = content.pricingPlans || [];
    const plan = plans.find((p) => p.id === planId) || plans[0] || {
      id: 'team',
      name: 'Team Play',
      weekdayPrice: 1500,
      weekendPrice: 1800,
    };

    const unavailableHours = new Set();
    for (const b of activeBookings) {
      for (const h of b.occupiedHours || []) {
        unavailableHours.add(Number(h));
      }
    }
    for (const blk of blockedSlots) {
      unavailableHours.add(Number(blk.startHour));
    }

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const currentHour = now.getHours();

    const slots = [];
    for (let h = openHour; h < closeHour; h++) {
      let available = true;
      let reason = '';

      if (h + dur > closeHour) {
        available = false;
        reason = 'Exceeds closing hour';
      } else if (date === todayStr && h <= currentHour) {
        available = false;
        reason = 'Past time slot';
      } else {
        for (let offset = 0; offset < dur; offset++) {
          if (unavailableHours.has(h + offset)) {
            available = false;
            reason = 'Already reserved or blocked';
            break;
          }
        }
      }

      const { hourlyRate, totalAmount } = calculateDynamicPricing({
        plan,
        dayType,
        startHour: h,
        duration: dur,
        config,
      });

      slots.push({
        value: `${String(h).padStart(2, '0')}:00`,
        startHour: h,
        label: `${formatHour12(h)} – ${formatHour12(h + 1)}`,
        shortLabel: formatHour12(h),
        available,
        reason,
        isPeak: h >= Number(config.peakStartHour ?? 18),
        hourlyRate,
        totalAmount,
      });
    }

    return res.json({
      date,
      dayType,
      duration: dur,
      plan,
      operatingHours: { openHour, closeHour },
      slots,
    });
  } catch (err) {
    return next(err);
  }
}

async function createBookingOrder(req, res, next) {
  try {
    const {
      date,
      startSlot,
      duration,
      planId,
      customerName,
      mobile,
      email,
      playersCount,
    } = req.body || {};

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'Valid booking date (YYYY-MM-DD) is required' });
    }
    if (!startSlot || !/^\d{2}:00$/.test(startSlot)) {
      return res.status(400).json({ message: 'Valid start time slot is required' });
    }
    if (!customerName || String(customerName).trim().length < 2) {
      return res.status(400).json({ message: 'Full name is required' });
    }
    if (!mobile || !/^[0-9+\-\s]{8,16}$/.test(String(mobile).trim())) {
      return res.status(400).json({ message: 'Valid mobile number is required' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ message: 'Valid email address is required' });
    }

    const startHour = Number(startSlot.split(':')[0]);
    const dur = Math.min(Math.max(Number(duration) || 1, 1), 6);
    const players = Math.min(Math.max(Number(playersCount) || 10, 1), 30);

    const [config, content, activeBookings, blockedSlots] = await Promise.all([
      store.getTurfConfig(),
      store.getSiteContent(),
      store.getBookingsForDate(date),
      store.getBlockedSlots(date),
    ]);

    const openHour = Number(config.openHour ?? 6);
    const closeHour = Number(config.closeHour ?? 23);

    if (startHour < openHour || startHour + dur > closeHour) {
      return res.status(400).json({ message: 'Selected slot and duration fall outside operating hours' });
    }

    const unavailableHours = new Set();
    for (const b of activeBookings) {
      for (const h of b.occupiedHours || []) {
        unavailableHours.add(Number(h));
      }
    }
    for (const blk of blockedSlots) {
      unavailableHours.add(Number(blk.startHour));
    }

    const occupiedHours = [];
    for (let offset = 0; offset < dur; offset++) {
      const hr = startHour + offset;
      if (unavailableHours.has(hr)) {
        return res.status(409).json({
          message: `Slot ${formatHour12(hr)} is no longer available. Please pick another time.`,
        });
      }
      occupiedHours.push(hr);
    }

    const dayType = isWeekendDate(date) ? 'weekend' : 'weekday';
    const plans = content.pricingPlans || [];
    const plan = plans.find((p) => p.id === planId) || plans[0];
    if (!plan) {
      return res.status(400).json({ message: 'Invalid pricing plan selected' });
    }

    const { hourlyRate, totalAmount } = calculateDynamicPricing({
      plan,
      dayType,
      startHour,
      duration: dur,
      config,
    });

    const bookingId = `TP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const order = await razorpayService.createOrder({
      amountInRupees: totalAmount,
      receipt: bookingId,
    });

    const booking = await store.createBooking({
      bookingId,
      date,
      startSlot,
      startHour,
      duration: dur,
      occupiedHours,
      planId: plan.id,
      planName: plan.name,
      dayType,
      hourlyRate,
      totalAmount,
      customerName: String(customerName).trim(),
      mobile: String(mobile).trim(),
      email: String(email).trim().toLowerCase(),
      playersCount: players,
      bookingStatus: 'pending',
      paymentStatus: 'pending',
      razorpayOrderId: order.id,
    });

    return res.status(201).json({
      booking,
      order,
    });
  } catch (err) {
    return next(err);
  }
}

async function lookupBooking(req, res, next) {
  try {
    const { bookingId } = req.params;
    const booking = await store.findBookingByCode(String(bookingId).toUpperCase());
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    return res.json({ booking });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAvailability,
  createBookingOrder,
  lookupBooking,
};
