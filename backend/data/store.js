const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const seedDoctors = require('./seedDoctors');

const DB_FILE = process.env.VERCEL
  ? path.join('/tmp', 'medicare-local-db.json')
  : path.join(__dirname, 'local-db.json');

const makeId = () => crypto.randomBytes(12).toString('hex');

const formatOffsetDate = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().split('T')[0];
};

const readDB = () => {
  if (!fs.existsSync(DB_FILE)) {
    return { users: [], doctors: [], appointments: [], messages: [] };
  }
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(raw);
};

const writeDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
};

const initStore = async () => {
  if (fs.existsSync(DB_FILE)) {
    return;
  }

  const now = new Date().toISOString();
  const doctors = seedDoctors.map((doc) => ({
    _id: makeId(),
    ...doc,
    createdAt: now,
    updatedAt: now,
  }));

  const demoPassword = await bcrypt.hash('demo123', 10);
  const demoUser = {
    _id: makeId(),
    name: 'Riya Sharma',
    email: 'demo@medicare.com',
    phone: '9876543210',
    password: demoPassword,
    createdAt: now,
    updatedAt: now,
  };

  const appointments = [
    {
      _id: makeId(),
      doctorId: doctors[0]._id,
      doctorName: doctors[0].name,
      specialty: doctors[0].specialty,
      fee: doctors[0].fee,
      patientName: 'Riya Sharma',
      email: 'demo@medicare.com',
      phone: '9876543210',
      age: 20,
      date: formatOffsetDate(1),
      timeSlot: '10:30 AM',
      reason: 'Mild fever and routine health checkup',
      status: 'Confirmed',
      userId: demoUser._id,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: makeId(),
      doctorId: doctors[1]._id,
      doctorName: doctors[1].name,
      specialty: doctors[1].specialty,
      fee: doctors[1].fee,
      patientName: 'Aarav Verma',
      email: 'aarav@example.com',
      phone: '9811223344',
      age: 22,
      date: formatOffsetDate(2),
      timeSlot: '12:00 PM',
      reason: 'Blood pressure consultation',
      status: 'Pending',
      userId: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: makeId(),
      doctorId: doctors[3]._id,
      doctorName: doctors[3].name,
      specialty: doctors[3].specialty,
      fee: doctors[3].fee,
      patientName: 'Neha Patel',
      email: 'neha@example.com',
      phone: '9898765432',
      age: 21,
      date: formatOffsetDate(-1),
      timeSlot: '04:00 PM',
      reason: 'Routine dental cleaning',
      status: 'Cancelled',
      userId: null,
      createdAt: now,
      updatedAt: now,
    },
  ];

  writeDB({
    users: [demoUser],
    doctors,
    appointments,
    messages: [],
  });
};

module.exports = { readDB, writeDB, initStore, makeId };
