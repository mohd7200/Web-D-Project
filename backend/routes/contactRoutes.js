const express = require('express');
const Message = require('../models/Message');
const { isMongoConnected } = require('../config/db');
const store = require('../data/store');

const router = express.Router();

// GET /api/contact
router.get('/', async (req, res) => {
  try {
    if (isMongoConnected()) {
      const messages = await Message.find().sort({ createdAt: -1 });
      return res.json(messages);
    }

    const db = store.readDB();
    res.json(db.messages || []);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load messages.', error: err.message });
  }
});

// POST /api/contact
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required.' });
    }

    const payload = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: (subject || 'General Inquiry').trim(),
      message: message.trim(),
    };

    if (isMongoConnected()) {
      const saved = await Message.create(payload);
      return res.status(201).json({ message: 'Message sent successfully!', data: saved });
    }

    const db = store.readDB();
    const now = new Date().toISOString();
    const saved = { _id: store.makeId(), ...payload, createdAt: now, updatedAt: now };
    db.messages = db.messages || [];
    db.messages.unshift(saved);
    store.writeDB(db);
    res.status(201).json({ message: 'Message sent successfully!', data: saved });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send message.', error: err.message });
  }
});

module.exports = router;
