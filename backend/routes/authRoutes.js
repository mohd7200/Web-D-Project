const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isMongoConnected } = require('../config/db');
const store = require('../data/store');
const { protect, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

const createToken = (user) =>
  jwt.sign(
    { id: String(user._id), name: user.name, email: user.email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const hashedPassword = await bcrypt.hash(password, 10);

    if (isMongoConnected()) {
      const existing = await User.findOne({ email: cleanEmail });
      if (existing) {
        return res.status(400).json({ message: 'An account with this email already exists.' });
      }
      const user = await User.create({
        name: name.trim(),
        email: cleanEmail,
        phone: (phone || '').trim(),
        password: hashedPassword,
      });
      const token = createToken(user);
      return res.status(201).json({
        token,
        user: { _id: user._id, name: user.name, email: user.email, phone: user.phone },
      });
    }

    const db = store.readDB();
    const existing = db.users.find((u) => u.email === cleanEmail);
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }
    const now = new Date().toISOString();
    const user = {
      _id: store.makeId(),
      name: name.trim(),
      email: cleanEmail,
      phone: (phone || '').trim(),
      password: hashedPassword,
      createdAt: now,
      updatedAt: now,
    };
    db.users.push(user);
    store.writeDB(db);

    const token = createToken(user);
    res.status(201).json({
      token,
      user: { _id: user._id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed.', error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    let user = null;

    if (isMongoConnected()) {
      user = await User.findOne({ email: cleanEmail });
    } else {
      const db = store.readDB();
      user = db.users.find((u) => u.email === cleanEmail);
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = createToken(user);
    res.json({
      token,
      user: { _id: user._id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed.', error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    if (isMongoConnected()) {
      const user = await User.findById(req.user.id).select('-password');
      if (!user) return res.status(404).json({ message: 'User not found.' });
      return res.json(user);
    }

    const db = store.readDB();
    const user = db.users.find((u) => u._id === req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (err) {
    res.status(500).json({ message: 'Could not load profile.', error: err.message });
  }
});

module.exports = router;
