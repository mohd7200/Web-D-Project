import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/api';
import StatusBadge from '../components/StatusBadge';

const STATUS_FILTERS = ['All', 'Pending', 'Confirmed', 'Cancelled'];
const TIME_SLOTS = ['09:30 AM', '10:30 AM', '12:00 PM', '02:30 PM', '04:00 PM', '05:30 PM'];

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ date: '', timeSlot: '', phone: '', reason: '' });

  const loadAppointments = () => {
    setLoading(true);
    apiRequest('/appointments')
      .then((data) => setAppointments(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleStatusChange = async (id, status) => {
    setError('');
    try {
      const updated = await apiRequest(`/appointments/${id}/status`, {
        method: 'PATCH',
        body: { status },
      });
      setAppointments((prev) => prev.map((a) => (a._id === id ? updated : a)));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this appointment permanently?')) return;
    setError('');
    try {
      await apiRequest(`/appointments/${id}`, { method: 'DELETE' });
      setAppointments((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const openEditModal = (appt) => {
    setEditing(appt);
    setEditForm({
      date: appt.date,
      timeSlot: appt.timeSlot,
      phone: appt.phone,
      reason: appt.reason || '',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const updated = await apiRequest(`/appointments/${editing._id}`, {
        method: 'PUT',
        body: editForm,
      });
      setAppointments((prev) => prev.map((a) => (a._id === editing._id ? updated : a)));
      setEditing(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const counts = {
    total: appointments.length,
    pending: appointments.filter((a) => a.status === 'Pending').length,
    confirmed: appointments.filter((a) => a.status === 'Confirmed').length,
    cancelled: appointments.filter((a) => a.status === 'Cancelled').length,
  };

  const visible =
    filter === 'All' ? appointments : appointments.filter((a) => a.status === filter);

  return (
    <div>
      <div className="section-header">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>Appointments</h1>
          <p>View, confirm, reschedule, cancel, or delete clinic bookings (Full CRUD).</p>
        </div>
        <Link to="/book" className="btn btn-primary btn-sm">
          + New Booking
        </Link>
      </div>

      {/* Counters */}
      <div className="summary-strip">
        <div className="mini-stat">
          <div className="num">{counts.total}</div>
          <div className="lbl">Total Bookings</div>
        </div>
        <div className="mini-stat">
          <div className="num">{counts.pending}</div>
          <div className="lbl">Pending</div>
        </div>
        <div className="mini-stat">
          <div className="num">{counts.confirmed}</div>
          <div className="lbl">Confirmed</div>
        </div>
        <div className="mini-stat">
          <div className="num">{counts.cancelled}</div>
          <div className="lbl">Cancelled</div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="pill-row" style={{ marginBottom: 20 }}>
        {STATUS_FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            className={`filter-pill ${filter === item ? 'active' : ''}`}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="empty-state">Loading appointments...</div>
      ) : visible.length === 0 ? (
        <div className="empty-state">
          <h3>No appointments in this category</h3>
          <p>Book a new visit to see it appear here.</p>
        </div>
      ) : (
        <div className="appointments-list">
          {visible.map((appt) => (
            <div key={appt._id} className="card card-hover appt-card">
              <div className="appt-info">
                <div className="appt-head">
                  <h3>{appt.doctorName}</h3>
                  <StatusBadge status={appt.status} />
                </div>
                <p className="appt-sub">
                  {appt.specialty} • Patient: <strong>{appt.patientName}</strong> (Age {appt.age})
                </p>
                <div className="appt-chips">
                  <span className="info-chip">📅 {appt.date}</span>
                  <span className="info-chip">🕒 {appt.timeSlot}</span>
                  <span className="info-chip">📞 {appt.phone}</span>
                  <span className="info-chip">₹{appt.fee}</span>
                </div>
                {appt.reason && (
                  <p style={{ marginTop: 10, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    Reason: {appt.reason}
                  </p>
                )}
              </div>

              <div className="appt-actions">
                {appt.status !== 'Confirmed' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleStatusChange(appt._id, 'Confirmed')}
                  >
                    Confirm
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => openEditModal(appt)}
                >
                  Edit
                </button>
                {appt.status !== 'Cancelled' && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleStatusChange(appt._id, 'Cancelled')}
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(appt._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit / Reschedule Modal */}
      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Reschedule Appointment</h3>
              <button type="button" className="close-btn" onClick={() => setEditing(null)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="form-group">
                <label htmlFor="editDate">Date</label>
                <input
                  id="editDate"
                  type="date"
                  className="form-control"
                  value={editForm.date}
                  onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="editSlot">Time Slot</label>
                <select
                  id="editSlot"
                  className="form-control"
                  value={editForm.timeSlot}
                  onChange={(e) => setEditForm({ ...editForm, timeSlot: e.target.value })}
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="editPhone">Phone</label>
                <input
                  id="editPhone"
                  type="tel"
                  className="form-control"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="editReason">Reason / Notes</label>
                <textarea
                  id="editReason"
                  className="form-control"
                  value={editForm.reason}
                  onChange={(e) => setEditForm({ ...editForm, reason: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => setEditing(null)}
                >
                  Close
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
