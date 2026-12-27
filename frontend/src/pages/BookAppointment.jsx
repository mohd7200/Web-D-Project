import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../api/api';
import { useAuth } from '../context/AuthContext';

const TIME_SLOTS = [
  '09:30 AM',
  '10:30 AM',
  '12:00 PM',
  '02:30 PM',
  '04:00 PM',
  '05:30 PM',
];

const getTomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

export default function BookAppointment() {
  const { doctorId } = useParams();
  const { user } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({
    doctorId: doctorId || '',
    patientName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    age: '',
    date: getTomorrow(),
    timeSlot: '10:30 AM',
    reason: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    apiRequest('/doctors')
      .then((data) => {
        setDoctors(data);
        if (!doctorId && data.length > 0) {
          setForm((prev) => ({ ...prev, doctorId: prev.doctorId || data[0]._id }));
        }
      })
      .catch((err) => setError(err.message));
  }, [doctorId]);

  useEffect(() => {
    if (doctorId) {
      setForm((prev) => ({ ...prev, doctorId }));
    }
  }, [doctorId]);

  const selectedDoctor = doctors.find((d) => d._id === form.doctorId);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(null);

    if (!form.doctorId) {
      setError('Please select a doctor.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiRequest('/appointments', {
        method: 'POST',
        body: form,
      });
      setSuccess(created);
      setForm((prev) => ({ ...prev, age: '', reason: '' }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Book Appointment</h1>
        <p>Fill out your visit details and pick a time slot that works for you.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && (
        <div className="alert alert-success">
          <strong>Appointment booked!</strong> Visit with <strong>{success.doctorName}</strong> on{' '}
          <strong>{success.date}</strong> at <strong>{success.timeSlot}</strong> is saved.{' '}
          <Link to="/appointments" style={{ textDecoration: 'underline', fontWeight: 600 }}>
            View in Appointments →
          </Link>
        </div>
      )}

      <div className="two-col-layout">
        <form className="card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="doctorId">Select Doctor</label>
            <select
              id="doctorId"
              name="doctorId"
              className="form-control"
              value={form.doctorId}
              onChange={handleChange}
              required
            >
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} — {doc.specialty} (₹{doc.fee})
                </option>
              ))}
            </select>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="patientName">Patient Name</label>
              <input
                id="patientName"
                name="patientName"
                type="text"
                className="form-control"
                placeholder="e.g., Rahul Sharma"
                value={form.patientName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="age">Age</label>
              <input
                id="age"
                name="age"
                type="number"
                min="1"
                max="120"
                className="form-control"
                placeholder="e.g., 20"
                value={form.age}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                className="form-control"
                placeholder="10-digit mobile number"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="date">Preferred Date</label>
            <input
              id="date"
              name="date"
              type="date"
              className="form-control"
              value={form.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Choose Time Slot</label>
            <div className="slot-grid">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={`slot-btn ${form.timeSlot === slot ? 'active' : ''}`}
                  onClick={() => setForm({ ...form, timeSlot: slot })}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reason">Symptoms / Reason for Visit</label>
            <textarea
              id="reason"
              name="reason"
              className="form-control"
              placeholder="Briefly describe how you are feeling..."
              value={form.reason}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Booking...' : 'Confirm Appointment'}
          </button>
        </form>

        {/* Live Summary */}
        <aside className="card card-hover summary-box">
          <h3>Booking Summary</h3>
          <div className="summary-row">
            <span>Doctor</span>
            <strong>{selectedDoctor ? selectedDoctor.name : '—'}</strong>
          </div>
          <div className="summary-row">
            <span>Specialty</span>
            <strong>{selectedDoctor ? selectedDoctor.specialty : '—'}</strong>
          </div>
          <div className="summary-row">
            <span>Patient</span>
            <strong>{form.patientName || '—'}</strong>
          </div>
          <div className="summary-row">
            <span>Date</span>
            <strong>{form.date || '—'}</strong>
          </div>
          <div className="summary-row">
            <span>Time Slot</span>
            <strong>{form.timeSlot || '—'}</strong>
          </div>
          <div className="summary-row">
            <span>Status</span>
            <strong>Pending Confirmation</strong>
          </div>

          <div className="summary-total">
            <span>Consultation Fee</span>
            <span>₹{selectedDoctor ? selectedDoctor.fee : 0}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
