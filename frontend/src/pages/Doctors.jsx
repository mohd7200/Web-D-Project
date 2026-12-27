import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/api';
import DoctorCard from '../components/DoctorCard';

const SPECIALTY_FILTERS = [
  'All',
  'General Physician',
  'Cardiologist',
  'Dermatologist',
  'Dentist',
  'Pediatrician',
  'Orthopedic',
];

export default function Doctors() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSpec = searchParams.get('specialty') || 'All';

  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState(initialSpec);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (specialty && specialty !== 'All') params.set('specialty', specialty);
    if (search.trim()) params.set('search', search.trim());

    apiRequest(`/doctors?${params.toString()}`)
      .then((data) => setDoctors(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [specialty, search]);

  const handleSpecialtyClick = (item) => {
    setSpecialty(item);
    if (item === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ specialty: item });
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Our Doctors</h1>
        <p>Find the right specialist and book your appointment in seconds.</p>
      </div>

      <div className="filter-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search by doctor name, specialty, or qualification..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="pill-row">
          {SPECIALTY_FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              className={`filter-pill ${specialty === item ? 'active' : ''}`}
              onClick={() => handleSpecialtyClick(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="empty-state">Loading doctors...</div>
      ) : doctors.length === 0 ? (
        <div className="empty-state">
          <h3>No doctors found</h3>
          <p>Try clearing your search or choosing "All" specialties.</p>
        </div>
      ) : (
        <div className="doctors-grid">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor._id} doctor={doctor} />
          ))}
        </div>
      )}
    </div>
  );
}
