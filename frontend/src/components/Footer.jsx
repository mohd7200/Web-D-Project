import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <strong>✚ MediCare Clinic Portal</strong>
          <p>Simple MERN Stack College Project • Built with React, Node, Express & MongoDB</p>
        </div>
        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/doctors">Doctors</Link>
          <Link to="/book">Book Visit</Link>
          <Link to="/appointments">Appointments</Link>
          <Link to="/contact">Contact</Link>
        </div>
      </div>
    </footer>
  );
}
