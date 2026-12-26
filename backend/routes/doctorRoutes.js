const express = require('express');
const Doctor = require('../models/Doctor');
const { isMongoConnected } = require('../config/db');
const store = require('../data/store');

const router = express.Router();

// GET /api/doctors?search=&specialty=
router.get('/', async (req, res) => {
  try {
    const search = (req.query.search || '').trim().toLowerCase();
    const specialty = (req.query.specialty || '').trim();

    let doctors = [];
    if (isMongoConnected()) {
      const filter = {};
      if (specialty && specialty !== 'All') {
        filter.specialty = specialty;
      }
      doctors = await Doctor.find(filter).sort({ name: 1 });
    } else {
      const db = store.readDB();
      doctors = db.doctors;
      if (specialty && specialty !== 'All') {
        doctors = doctors.filter((d) => d.specialty === specialty);
      }
    }

    if (search) {
      doctors = doctors.filter(
        (d) =>
          d.name.toLowerCase().includes(search) ||
          d.specialty.toLowerCase().includes(search) ||
          d.qualification.toLowerCase().includes(search)
      );
    }

    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load doctors.', error: err.message });
  }
});

// GET /api/doctors/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let doctor = null;

    if (isMongoConnected()) {
      doctor = await Doctor.findById(id);
    } else {
      const db = store.readDB();
      doctor = db.doctors.find((d) => d._id === id);
    }

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load doctor.', error: err.message });
  }
});

// POST /api/doctors
router.post('/', async (req, res) => {
  try {
    const { name, specialty, qualification, experience, fee, availability, bio } = req.body;
    if (!name || !specialty || !qualification) {
      return res.status(400).json({ message: 'Name, specialty, and qualification are required.' });
    }

    const initials = name
      .replace(/^Dr\.\s*/i, '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');

    const payload = {
      name: name.trim(),
      specialty: specialty.trim(),
      qualification: qualification.trim(),
      experience: Number(experience) || 1,
      fee: Number(fee) || 400,
      availability: availability || 'Mon - Sat, 10:00 AM - 4:00 PM',
      rating: 4.8,
      initials: initials || 'DR',
      bio: bio || '',
    };

    if (isMongoConnected()) {
      const doctor = await Doctor.create(payload);
      return res.status(201).json(doctor);
    }

    const db = store.readDB();
    const now = new Date().toISOString();
    const doctor = { _id: store.makeId(), ...payload, createdAt: now, updatedAt: now };
    db.doctors.push(doctor);
    store.writeDB(db);
    res.status(201).json(doctor);
  } catch (err) {
    res.status(500).json({ message: 'Failed to add doctor.', error: err.message });
  }
});

module.exports = router;
