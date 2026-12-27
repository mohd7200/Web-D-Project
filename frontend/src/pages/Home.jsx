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

          </div>
  );
}
