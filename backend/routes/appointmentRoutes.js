const express = require('express');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { isMongoConnected } = require('../config/db');
const store = require('../data/store');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

const ALLOWED_STATUSES = ['Pending', 'Confirmed', 'Cancelled'];

// GET /api/appointments?status=
router.get('/', async (req, res) => {
  try {
    const status = (req.query.status || '').trim();

    if (isMongoConnected()) {
      const filter = {};
      if (status && status !== 'All' && ALLOWED_STATUSES.includes(status)) {
        filter.status = status;
      }
      const appointments = await Appointment.find(filter).sort({ createdAt: -1 });
      return res.json(appointments);
    }

    const db = store.readDB();
    let appointments = [...db.appointments].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    if (status && status !== 'All' && ALLOWED_STATUSES.includes(status)) {
      appointments = appointments.filter((a) => a.status === status);
    }
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load appointments.', error: err.message });
  }
});

// POST /api/appointments
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { doctorId, patientName, email, phone, age, date, timeSlot, reason } = req.body;

    if (!doctorId || !patientName || !email || !phone || !age || !date || !timeSlot) {
      return res.status(400).json({ message: 'Please fill in all required booking fields.' });
    }

    let doctor = null;
    if (isMongoConnected()) {
      doctor = await Doctor.findById(doctorId);
    } else {
      const db = store.readDB();
      doctor = db.doctors.find((d) => d._id === doctorId);
    }

    if (!doctor) {
      return res.status(404).json({ message: 'Selected doctor was not found.' });
    }

    const payload = {
      doctorId: String(doctor._id),
      doctorName: doctor.name,
      specialty: doctor.specialty,
      fee: doctor.fee,
      patientName: patientName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      age: Number(age),
      date,
      timeSlot,
      reason: (reason || 'General Consultation').trim(),
      status: 'Pending',
      userId: req.user ? req.user.id : null,
    };

    if (isMongoConnected()) {
      const appointment = await Appointment.create(payload);
      return res.status(201).json(appointment);
    }

    const db = store.readDB();
    const now = new Date().toISOString();
    const appointment = {
      _id: store.makeId(),
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
    db.appointments.unshift(appointment);
    store.writeDB(db);
    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ message: 'Failed to book appointment.', error: err.message });
  }
});

// PUT /api/appointments/:id (reschedule / edit details)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { date, timeSlot, reason, phone } = req.body;

    if (isMongoConnected()) {
      const updated = await Appointment.findByIdAndUpdate(
        id,
        {
          ...(date && { date }),
          ...(timeSlot && { timeSlot }),
          ...(reason !== undefined && { reason: reason.trim() }),
          ...(phone && { phone: phone.trim() }),
        },
        { new: true }
      );
      if (!updated) return res.status(404).json({ message: 'Appointment not found.' });
      return res.json(updated);
    }

    const db = store.readDB();
    const index = db.appointments.findIndex((a) => a._id === id);
    if (index === -1) return res.status(404).json({ message: 'Appointment not found.' });

    db.appointments[index] = {
      ...db.appointments[index],
      ...(date && { date }),
      ...(timeSlot && { timeSlot }),
      ...(reason !== undefined && { reason: reason.trim() }),
      ...(phone && { phone: phone.trim() }),
      updatedAt: new Date().toISOString(),
    };
    store.writeDB(db);
    res.json(db.appointments[index]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update appointment.', error: err.message });
  }
});

// PATCH /api/appointments/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    if (isMongoConnected()) {
      const updated = await Appointment.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      );
      if (!updated) return res.status(404).json({ message: 'Appointment not found.' });
      return res.json(updated);
    }

    const db = store.readDB();
    const index = db.appointments.findIndex((a) => a._id === id);
    if (index === -1) return res.status(404).json({ message: 'Appointment not found.' });

    db.appointments[index] = {
      ...db.appointments[index],
      status,
      updatedAt: new Date().toISOString(),
    };
    store.writeDB(db);
    res.json(db.appointments[index]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update status.', error: err.message });
  }
});

// DELETE /api/appointments/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (isMongoConnected()) {
      const deleted = await Appointment.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: 'Appointment not found.' });
      return res.json({ message: 'Appointment deleted.', id });
    }

    const db = store.readDB();
    const index = db.appointments.findIndex((a) => a._id === id);
    if (index === -1) return res.status(404).json({ message: 'Appointment not found.' });

    db.appointments.splice(index, 1);
    store.writeDB(db);
    res.json({ message: 'Appointment deleted.', id });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete appointment.', error: err.message });
  }
});

module.exports = router;
