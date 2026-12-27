import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => setOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon">✚</span>
          <span>MediCare</span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-label="Toggle menu"
          onClick={() => setOpen(!open)}
        >
          {open ? '✕' : '☰'}
        </button>

        <div className={`nav-collapse ${open ? 'open' : ''}`}>
          <nav className="nav-links">
            <NavLink to="/" end className="nav-link" onClick={closeMenu}>
              Home
            </NavLink>
            <NavLink to="/doctors" className="nav-link" onClick={closeMenu}>
              Doctors
            </NavLink>
            <NavLink to="/book" className="nav-link" onClick={closeMenu}>
              Book Visit
            </NavLink>
            <NavLink to="/appointments" className="nav-link" onClick={closeMenu}>
              Appointments
            </NavLink>
            <NavLink to="/contact" className="nav-link" onClick={closeMenu}>
              Contact
            </NavLink>
          </nav>

          <div className="nav-actions">
            {user ? (
              <>
                <span className="user-pill">Hi, {user.name.split(' ')[0]}</span>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm" onClick={closeMenu}>
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
