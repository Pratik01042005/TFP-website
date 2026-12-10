const crypto = require('crypto');
const store = require('../services/dataStore');

async function submitTrialBooking(req, res, next) {
  try {
    const {
      parentName,
      mobile,
      email,
      playerName,
      playerAge,
      programmeId,
      locationName,
      preferredDate,
      preferredSession,
      notes,
    } = req.body || {};

    if (!parentName || String(parentName).trim().length < 2) {
      return res.status(400).json({ message: 'Parent or guardian name is required' });
    }
    if (!mobile || !/^[0-9+\-\s]{8,16}$/.test(String(mobile).trim())) {
      return res.status(400).json({ message: 'Valid mobile/WhatsApp number is required' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ message: 'Valid email address is required' });
    }
    if (!playerName || String(playerName).trim().length < 2) {
      return res.status(400).json({ message: 'Player full name is required' });
    }

    const age = Number(playerAge);
    if (!age || age < 4 || age > 25) {
      return res.status(400).json({ message: 'Please enter player age between 4 and 25' });
    }
    if (!preferredDate || !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
      return res.status(400).json({ message: 'Please select a preferred trial date' });
    }

    const content = await store.getSiteContent();
    const prog = (content.programmes || []).find((p) => p.id === programmeId) || content.programmes?.[0];
    const trialId = `TFP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const trial = await store.createTrialBooking({
      trialId,
      parentName: String(parentName).trim(),
      mobile: String(mobile).trim(),
      email: String(email).trim().toLowerCase(),
      playerName: String(playerName).trim(),
      playerAge: age,
      programmeId: prog?.id || programmeId || 'development',
      programmeName: prog ? `${prog.name} (${prog.ageGroup})` : 'Academy Trial',
      locationName: String(locationName || content.locations?.[0]?.name || 'TFP Main Arena').trim(),
      preferredDate,
      preferredSession: String(preferredSession || 'Evening Session').trim(),
      notes: String(notes || '').trim(),
      status: 'pending',
    });

    console.log(`[Trial] New academy trial booked: ${trial.trialId} for ${trial.playerName} (${trial.programmeName})`);
    return res.status(201).json({ trial });
  } catch (err) {
    return next(err);
  }
}

async function submitEnquiry(req, res, next) {
  try {
    const { name, email, phone, topic, message } = req.body || {};
    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ message: 'Your name is required' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ message: 'Valid email address is required' });
    }
    if (!message || String(message).trim().length < 5) {
      return res.status(400).json({ message: 'Please enter a short message or question' });
    }

    const enquiryId = `ENQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const enquiry = await store.createEnquiry({
      enquiryId,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone || '').trim(),
      topic: String(topic || 'General Academy Enquiry').trim(),
      message: String(message).trim(),
      status: 'new',
    });

    console.log(`[Enquiry] New enquiry ${enquiry.enquiryId} from ${enquiry.name}`);
    return res.status(201).json({ enquiry });
  } catch (err) {
    return next(err);
  }
}

module.exports = { submitTrialBooking, submitEnquiry };
