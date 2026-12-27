import React from 'react';
import { Link } from 'react-router-dom';

export default function DoctorCard({ doctor }) {
  return (
    <div className="card card-hover doctor-card">
      <div className="doctor-top">
        <div className="doctor-avatar">{doctor.initials || 'DR'}</div>
        <div>
          <h3 className="doctor-name">{doctor.name}</h3>
          <span className="doctor-spec">{doctor.specialty}</span>
        </div>
      </div>

      <p className="doctor-bio">{doctor.bio}</p>

      <div className="doctor-meta">
        <div className="doctor-meta-row">
          <span>Qualification</span>
          <strong>{doctor.qualification}</strong>
        </div>
        <div className="doctor-meta-row">
          <span>Experience</span>
          <strong>{doctor.experience} Years</strong>
        </div>
        <div className="doctor-meta-row">
          <span>Rating</span>
          <strong>★ {doctor.rating}</strong>
        </div>
        <div className="doctor-meta-row">
          <span>Timing</span>
          <strong>{doctor.availability.split(',')[1]?.trim() || doctor.availability}</strong>
        </div>
      </div>

      <div className="doctor-footer">
        <div className="doctor-fee">
          ₹{doctor.fee}
          <small>Consultation fee</small>
        </div>
        <Link to={`/book/${doctor._id}`} className="btn btn-primary btn-sm">
          Book Now
        </Link>
      </div>
    </div>
  );
}
