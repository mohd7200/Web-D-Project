# MediCare — Simple Clinic & Doctor Appointment Portal

A simple, beginner-friendly **MERN Stack** (MongoDB, Express.js, React.js, Node.js) web application for browsing doctors, booking clinic appointments, and managing appointment status. Built with a clean **Brown & White** theme, **curved cards**, and smooth **hover effects**.

## Live Deployment Link
- **Live Demo:** https://medicare-web-d-project.vercel.app
- **GitHub Repository:** https://github.com/mohd7200/Web-D-Project

## Features
- **Home Page:** Overview of MediCare, specialties, featured doctors, and how booking works.
- **Doctors Directory:** Search doctors by name/specialty and filter using specialty pills.
- **Book Appointment:** Simple form with doctor selection, date picker, clickable time slots, and live summary.
- **Manage Appointments (Full CRUD):** View all appointments, filter by status, reschedule/edit, update status (`Pending` / `Confirmed` / `Cancelled`), and delete.
- **Simple Auth:** Register and Login using `bcryptjs` password hashing and `JWT` tokens.
- **Contact Page:** Clinic details and message submission form.

## Tech Stack
- **Frontend:** React.js (Vite), React Router DOM, CSS (custom Brown & White theme)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose _(includes an automatic local JSON fallback for quick local demos when `MONGO_URI` is not configured)_
- **Auth:** `bcryptjs`, `jsonwebtoken`

## Folder Structure
```text
medicare/
├── backend/
│   ├── config/db.js          # MongoDB connection helper
│   ├── models/               # Mongoose schemas (User, Doctor, Appointment, Message)
│   ├── data/                 # Seed doctors & optional local fallback store
│   ├── middleware/auth.js    # JWT verification middleware
│   ├── routes/               # Express REST API routes
│   ├── server.js             # Entry point
│   └── .env.example          # Environment variable template
└── frontend/
    ├── src/
    │   ├── api/api.js        # Backend API helper
    │   ├── context/          # AuthContext
    │   ├── components/       # Navbar, Footer, DoctorCard, StatusBadge
    │   ├── pages/            # Home, Doctors, BookAppointment, Appointments, Login, Register, Contact
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    └── vite.config.js
```

## How to Run Locally

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # Add your MongoDB Atlas MONGO_URI (optional for local demo)
npm start
```
Backend runs on `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Check server & database mode |
| `POST` | `/api/auth/register` | Register a new patient |
| `POST` | `/api/auth/login` | Login patient |
| `GET` | `/api/auth/me` | Get current logged-in user |
| `GET` | `/api/doctors` | List all doctors (supports `?search=` & `?specialty=`) |
| `GET` | `/api/doctors/:id` | Get single doctor details |
| `POST` | `/api/doctors` | Add a doctor |
| `GET` | `/api/appointments` | List all appointments (supports `?status=`) |
| `POST` | `/api/appointments` | Book a new appointment |
| `PUT` | `/api/appointments/:id` | Edit / reschedule an appointment |
| `PATCH` | `/api/appointments/:id/status` | Update appointment status |
| `DELETE` | `/api/appointments/:id` | Delete an appointment |
| `POST` | `/api/contact` | Save a contact message |
| `GET` | `/api/contact` | List contact messages |

## Demo Login (optional)
- **Email:** `demo@medicare.com`
- **Password:** `demo123`
