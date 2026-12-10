const store = require('../services/dataStore');

async function getContent(req, res, next) {
  try {
    const [content, turfConfig] = await Promise.all([
      store.getSiteContent(),
      store.getTurfConfig(),
    ]);
    return res.json({ content, turfConfig });
  } catch (err) {
    return next(err);
  }
}

async function subscribeNewsletter(req, res, next) {
  try {
    const { email } = req.body || {};
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }
    const result = await store.addNewsletterEmail(email);
    return res.status(201).json({ subscribed: true, email: result.email });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getContent, subscribeNewsletter };
