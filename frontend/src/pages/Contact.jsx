import React, { useState } from 'react';
import { apiRequest } from '../api/api';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });
    setSending(true);
    try {
      await apiRequest('/contact', { method: 'POST', body: form });
      setStatus({ type: 'success', text: 'Thank you! Your message has been sent to MediCare.' });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Contact MediCare</h1>
        <p>Have a question about appointments or doctors? Send us a quick message.</p>
      </div>

      <div className="two-col-layout">
        <div className="card">
          <h3 style={{ color: 'var(--brown-dark)', marginBottom: 14 }}>Send a Message</h3>
          {status.text && (
            <div className={`alert alert-${status.type === 'success' ? 'success' : 'error'}`}>
              {status.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="c-name">Your Name</label>
                <input
                  id="c-name"
                  type="text"
                  className="form-control"
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="c-email">Email</label>
                <input
                  id="c-email"
                  type="email"
                  className="form-control"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="c-subject">Subject</label>
              <input
                id="c-subject"
                type="text"
                className="form-control"
                placeholder="e.g., Timing inquiry"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="c-msg">Message</label>
              <textarea
                id="c-msg"
                className="form-control"
                placeholder="Write your message here..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={sending}>
              {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>

        <aside className="card">
          <h3 style={{ color: 'var(--brown-dark)', marginBottom: 14 }}>Clinic Information</h3>
          <div className="info-list">
            <div className="info-item">
              <div className="info-icon">📍</div>
              <div>
                <strong>Address</strong>
                <span>12 Health Avenue, Sector 18, New Delhi</span>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">📞</div>
              <div>
                <strong>Phone</strong>
                <span>+91 98765 43210</span>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">✉️</div>
              <div>
                <strong>Email</strong>
                <span>care@medicare-clinic.com</span>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">🕒</div>
              <div>
                <strong>Opening Hours</strong>
                <span>Mon – Sat: 9:00 AM to 6:30 PM</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
