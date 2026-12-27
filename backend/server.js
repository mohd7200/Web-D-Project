require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, isMongoConnected } = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const contactRoutes = require('./routes/contactRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || '*',
  })
);
app.use(express.json());

// Ensure database is initialized once (works for both local server & Vercel serverless)
let dbInitPromise = null;
const ensureDB = async () => {
  if (!dbInitPromise) {
    dbInitPromise = connectDB();
  }
  return dbInitPromise;
};

app.use(async (req, res, next) => {
  try {
    await ensureDB();
    next();
  } catch (err) {
    res.status(500).json({ message: 'Database initialization failed.', error: err.message });
  }
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'MediCare API',
    database: isMongoConnected() ? 'mongodb' : 'local-json-fallback',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/contact', contactRoutes);

// 404 handler for unknown API paths
app.use('/api/*', (req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

// Start HTTP listener only when run directly (not imported by Vercel serverless)
if (require.main === module) {
  ensureDB().then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 MediCare backend running on http://localhost:${PORT}`);
    });
  });
}

module.exports = app;
