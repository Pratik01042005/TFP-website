const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { isMongoReady } = require('../config/db');
const User = require('../models/User');
const { getJwtSecret } = require('../middleware/auth');

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@turfplay.local').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'TurfPlayAdmin@2026';

    let user = null;
    if (isMongoReady()) {
      user = await User.findOne({ email: email.toLowerCase() }).lean();
      if (!user && email.toLowerCase() === adminEmail && password === adminPassword) {
        const hash = await bcrypt.hash(adminPassword, 10);
        const created = await User.create({
          name: 'TurfPlay Admin',
          email: adminEmail,
          passwordHash: hash,
          role: 'admin',
        });
        user = created.toObject();
      } else if (user) {
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) {
          return res.status(401).json({ message: 'Invalid credentials' });
        }
      }
    }

    if (!user) {
      if (email.toLowerCase() === adminEmail && password === adminPassword) {
        user = {
          _id: 'env-admin',
          name: 'TurfPlay Admin',
          email: adminEmail,
          role: 'admin',
        };
      } else {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      getJwtSecret(),
      { expiresIn: '12h' }
    );

    return res.json({
      token,
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { login };
