const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const seedDoctors = require('../data/seedDoctors');
const store = require('../data/store');

let mongoConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.log('ℹ️  No MONGO_URI found — running with local JSON fallback store (backend/data/local-db.json).');
    await store.initStore();
    mongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    mongoConnected = true;
    console.log(`✅ MongoDB connected: ${mongoose.connection.host}`);
    await seedMongoIfEmpty();
    return true;
  } catch (err) {
    console.log(`⚠️  MongoDB not reachable (${err.message}).`);
    console.log('ℹ️  Switching to local JSON fallback store so the app still runs smoothly.');
    await store.initStore();
    mongoConnected = false;
    return false;
  }
};

const seedMongoIfEmpty = async () => {
  const doctorCount = await Doctor.countDocuments();
  let doctors = [];

  if (doctorCount === 0) {
    doctors = await Doctor.insertMany(seedDoctors);
    console.log(`🌱 Seeded ${doctors.length} doctors into MongoDB.`);
  } else {
    doctors = await Doctor.find();
  }

  const demoEmail = 'demo@medicare.com';
  let demoUser = await User.findOne({ email: demoEmail });
  if (!demoUser) {
    const hashedPassword = await bcrypt.hash('demo123', 10);
    demoUser = await User.create({
      name: 'Riya Sharma',
      email: demoEmail,
      phone: '9876543210',
      password: hashedPassword,
    });
    console.log('🌱 Seeded demo user: demo@medicare.com / demo123');
  }

  const appointmentCount = await Appointment.countDocuments();
  if (appointmentCount === 0 && doctors.length >= 3) {
    const today = new Date();
    const formatDate = (offset) => {
      const d = new Date(today);
      d.setDate(today.getDate() + offset);
      return d.toISOString().split('T')[0];
    };

    await Appointment.insertMany([
      {
        doctorId: String(doctors[0]._id),
        doctorName: doctors[0].name,
        specialty: doctors[0].specialty,
        fee: doctors[0].fee,
        patientName: 'Riya Sharma',
        email: demoEmail,
        phone: '9876543210',
        age: 20,
        date: formatDate(1),
        timeSlot: '10:30 AM',
        reason: 'Mild fever and routine health checkup',
        status: 'Confirmed',
        userId: String(demoUser._id),
      },
      {
        doctorId: String(doctors[1]._id),
        doctorName: doctors[1].name,
        specialty: doctors[1].specialty,
        fee: doctors[1].fee,
        patientName: 'Aarav Verma',
        email: 'aarav@example.com',
        phone: '9811223344',
        age: 22,
        date: formatDate(2),
        timeSlot: '12:00 PM',
        reason: 'Blood pressure consultation',
        status: 'Pending',
      },
      {
        doctorId: String(doctors[3]._id),
        doctorName: doctors[3].name,
        specialty: doctors[3].specialty,
        fee: doctors[3].fee,
        patientName: 'Neha Patel',
        email: 'neha@example.com',
        phone: '9898765432',
        age: 21,
        date: formatDate(-1),
        timeSlot: '04:00 PM',
        reason: 'Routine dental cleaning',
        status: 'Cancelled',
      },
    ]);
    console.log('🌱 Seeded 3 sample appointments into MongoDB.');
  }
};

const isMongoConnected = () => mongoConnected;

module.exports = { connectDB, isMongoConnected };
