import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';
import DoctorCard from '../components/DoctorCard';

const SPECIALTIES = [
  { name: 'General Physician', icon: '🩺' },
  { name: 'Cardiologist', icon: '❤️' },
  { name: 'Dermatologist', icon: '🌿' },
  { name: 'Dentist', icon: '🦷' },
  { name: 'Pediatrician', icon: '🧸' },
  { name: 'Orthopedic', icon: '🦴' },
];

export default function Home() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    apiRequest('/doctors')
      .then((data) => setDoctors(data.slice(0, 3)))
      .catch(() => setDoctors([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="hero">
        <div>
          <span className="hero-badge">✚ Simple & Trusted Clinic Care</span>
          <h1>Book Doctor Appointments in Just a Few Clicks</h1>
          <p>
            MediCare connects you with friendly, experienced doctors. Browse specialties, pick a
            convenient time slot, and manage all your visits in one clean place.
          </p>
          <div className="hero-buttons">
            <Link to="/book" className="btn btn-white">
              Book Appointment
            </Link>
            <Link to="/doctors" className="btn btn-ghost">
              Browse Doctors
            </Link>
          </div>
        </div>

        <div className="hero-stats-card">
          <div className="stat-box">
            <div className="stat-num">8+</div>
            <div className="stat-label">Expert Doctors</div>
          </div>
          <div className="stat-box">
            <div className="stat-num">6</div>
            <div className="stat-label">Specialties</div>
          </div>
          <div className="stat-box">
            <div className="stat-num">Easy</div>
            <div className="stat-label">Online Booking</div>
          </div>
          <div className="stat-box">
            <div className="stat-num">24/7</div>
            <div className="stat-label">Support Desk</div>
          </div>
        </div>
      </section>

      {/* Specialties */}
      <section className="section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Browse by Specialty</h2>
            <p className="section-subtitle">Click a specialty card to see matching doctors</p>
          </div>
        </div>

        <div className="specialty-grid">
          {SPECIALTIES.map((item) => (
            <button
              key={item.name}
              type="button"
              className="specialty-card"
              onClick={() => navigate(`/doctors?specialty=${encodeURIComponent(item.name)}`)}
            >
              <div className="specialty-emoji">{item.icon}</div>
              <div className="specialty-name">{item.name}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Featured Doctors</h2>
            <p className="section-subtitle">Friendly specialists available this week</p>
          </div>
          <Link to="/doctors" className="btn btn-outline btn-sm">
            View All Doctors →
          </Link>
        </div>

        {loading ? (
          <div className="empty-state">Loading doctors...</div>
        ) : doctors.length === 0 ? (
          <div className="empty-state">
            <h3>Could not load doctors</h3>
            <p>Make sure the backend server is running on port 5000.</p>
          </div>
        ) : (
          <div className="doctors-grid">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor._id} doctor={doctor} />
            ))}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="section">
        <div className="section-header">
          <div>
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">Three simple steps to visit your doctor</p>
          </div>
        </div>

        <div className="steps-grid">
          <div className="card card-hover step-card">
            <div className="step-num">1</div>
            <h3>Choose a Doctor</h3>
            <p>Search by name or pick a specialty that fits your health concern.</p>
          </div>
          <div className="card card-hover step-card">
            <div className="step-num">2</div>
            <h3>Pick Date & Slot</h3>
            <p>Fill out your basic details and select a morning, afternoon, or evening slot.</p>
          </div>
          <div className="card card-hover step-card">
            <div className="step-num">3</div>
            <h3>Track or Reschedule</h3>
            <p>View status, confirm, edit, or cancel appointments anytime from Appointments page.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
