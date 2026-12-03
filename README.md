# WEBDEV_CAPSTONE
# 🏥 MediBook – Doctor Appointment Booking System

> **Web Development 3 – Capstone Project**
> A full-stack MERN application (MongoDB, Express, React, Node.js) that lets patients find verified doctors and book appointments online, lets doctors manage their schedule and prescriptions, and gives admins full control over the platform.

**Live demo:** `https://<your-site>.netlify.app` · **API:** `https://<your-site>.netlify.app/api`
*(Replace these after deploying. See [Deploying to Netlify](#-deploying-to-netlify).)*

---

## 📑 Table of Contents

1. [Problem Statement](#a-problem-statement)
2. [Solution & Technology Stack](#b-solution--technology-stack)
3. [How to Run the Application](#c-how-to-run-the-application)
4. [Actors / User Roles](#d-actors--user-roles)
5. [Actor-Wise API Documentation](#e-actor-wise-api-documentation)
6. [Deploying to Netlify](#-deploying-to-netlify)
7. [Folder Structure](#-folder-structure)
8. [Database Design](#-database-design)
9. [Course Concepts Implemented](#-web-development-3-concepts-implemented)

---

## A. Problem Statement

Booking a doctor's appointment in many Indian towns and cities still means **phoning the clinic during working hours, waiting in long queues, or walking in without knowing whether the doctor is available**. This causes:

- **Wasted time for patients**: hours in waiting rooms, repeat visits when the doctor is unavailable.
- **No transparency**: patients can't compare doctors by specialization, fees, experience or reviews before visiting.
- **Overbooking and no-shows for clinics**: paper registers and phone calls lead to double-booked slots and no record of cancellations.
- **Lost medical records**: prescriptions on paper slips are easily misplaced.
- **No quality control**: anyone can claim to be a specialist; there is no verification step.

### Target users

| User | Real-world use case |
|---|---|
| **Patients** | Search for a cardiologist near them, compare fees and ratings, book a free 11:00 AM slot on Thursday, and later read their prescription online. |
| **Doctors / clinics** | Publish working days and time slots, accept or reject booking requests, mark consultations complete and write digital prescriptions. |
| **Platform admin** | Verify doctors before they go live, block abusive accounts, moderate reviews, and monitor platform activity. |

### Why it is needed

A single platform with **real-time slot availability**, **verified doctors**, **digital prescriptions** and **role-based dashboards** removes phone-call booking, prevents double bookings at the database level, and builds trust through admin verification and patient reviews.

---

## B. Solution & Technology Stack

### Proposed solution

MediBook is a **role-based web application** with a React single-page frontend and a REST API backend. Each of the three actors gets their own dashboard and set of permissions, enforced on the server by JWT authentication and role-based authorization middleware.

### Features implemented

**Patient**
- Register / login (JWT), manage profile, change password
- Search doctors by name; filter by specialization and max fees; sort by rating, fees, experience, name; paginated results
- View doctor profile, reviews and **live available slots** for the next 14 days
- Book an appointment (already-booked and past slots are disabled)
- View appointments by status, cancel pending/confirmed ones
- Read prescriptions and doctor notes
- Rate and review a doctor after a completed appointment (one review per appointment)

**Doctor**
- Register with professional details (starts as *pending approval*)
- Practice settings: specialization, qualification, fees, clinic address, about, **working days** and **time slots**
- Dashboard with stats: today's appointments, pending requests, completed count, earnings, rating
- Filter appointments by status and date
- Confirm / reject requests, mark completed, cancel
- Add / edit digital prescriptions and notes

**Admin**
- Dashboard with platform statistics and charts (appointments by status, doctors by specialization, revenue)
- Approve / revoke doctors
- Search, filter, block / unblock and delete users (cascade deletes their appointments and reviews)
- View and cancel any appointment, filter by status/date
- Moderate (delete) reviews, with automatic recalculation of the doctor's rating

**System-level**
- Double-booking prevention by a **MongoDB partial unique index** on `(doctor, date, timeSlot)` plus an application-level check
- Status workflow enforcement (`pending → confirmed/rejected`, `confirmed → completed`)
- Readable appointment IDs (`APT-1001`) via an atomic counter
- Central error handling, input validation and consistent JSON response format
- Fully responsive UI (mobile navbar, responsive grids and tables)

### Technology stack

| Layer | Technology | How it is used |
|---|---|---|
| Frontend | **React 18** | Component-based SPA with hooks (`useState`, `useEffect`, `useCallback`, `useContext`) |
| Build tool | **Vite 5** | Fast dev server and production build |
| Routing | **React Router v6** | Public, protected and role-restricted routes (`ProtectedRoute`) |
| State | **Context API** | `AuthContext` stores the logged-in user and token globally |
| HTTP client | **Axios** | Shared instance with interceptors that attach the JWT and handle expired sessions |
| Notifications | **react-hot-toast** | Success / error toasts |
| Styling | **Custom CSS** (CSS variables, Grid, Flexbox, media queries) | Responsive design without a UI framework |
| Backend | **Node.js + Express 4** | REST API, MVC structure (routes → controllers → models) |
| Database | **MongoDB + Mongoose 8** | Schemas, validation, indexes, hooks, population, aggregation pipelines |
| Auth | **JSON Web Tokens + bcryptjs** | Stateless authentication; passwords hashed with bcrypt |
| Validation | **express-validator** | Request body / param validation with field-level error messages |
| Security | **helmet, cors** | Secure HTTP headers; CORS restricted to the frontend URL |
| Logging | **morgan** | HTTP request logging in development |
| Config | **dotenv** | Environment variables |
| Deployment | **Netlify** (+ serverless-http) | One site: React as static files, Express API as a Netlify Function |
| Cloud DB | **MongoDB Atlas** | Hosted database for production |

---

## C. How to Run the Application

### 1. Prerequisites

| Software | Version | Check with |
|---|---|---|
| Node.js | 18 or later (20 LTS recommended) | `node -v` |
| npm | 9 or later | `npm -v` |
| Git | any | `git --version` |
| MongoDB | Local MongoDB 6+ **or** a free MongoDB Atlas cluster | `mongosh --version` |

### 2. Clone the repository

```bash
git clone https://github.com/<your-username>/medibook.git
cd medibook
```

### 3. Install dependencies

```bash
# Backend
cd server
npm install

# Frontend (in a second terminal, or after the backend finishes)
cd ../client
npm install
```

### 4. Configure environment variables

**Backend**: copy the example file and edit it:

```bash
cd server
cp .env.example .env        # Windows: copy .env.example .env
```

| Variable | Example | Description |
|---|---|---|
| `PORT` | `5000` | Port for the local API server |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/medibook` | MongoDB connection string (local or Atlas) |
| `JWT_SECRET` | `a_long_random_string` | Secret used to sign tokens. **Use a long random value.** |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `CLIENT_URL` | `http://localhost:5173` | Allowed frontend origin(s) for CORS, comma-separated |
| `NODE_ENV` | `development` | `development` or `production` |

**Frontend**:

```bash
cd client
cp .env.example .env
```

| Variable | Example | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` | Base URL of the backend API (local only; leave unset on Netlify) |

### 5. Set up the database

**Option A: Local MongoDB**
1. Install MongoDB Community Server and start it (`mongod`, or the MongoDB service on Windows).
2. Keep `MONGO_URI=mongodb://127.0.0.1:27017/medibook`.

**Option B: MongoDB Atlas (recommended, also used for Vercel)**
1. Create a free cluster at <https://www.mongodb.com/cloud/atlas>.
2. **Database Access** → add a database user with a password.
3. **Network Access** → add IP `0.0.0.0/0` (required for Vercel).
4. **Connect → Drivers** → copy the connection string and add the database name:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/medibook?retryWrites=true&w=majority`
5. Paste it as `MONGO_URI` in `server/.env`.

**Seed demo data** (an admin, 5 approved doctors, 1 pending doctor, 1 patient):

```bash
cd server
npm run seed              # add demo data
npm run seed -- --fresh   # wipe everything and re-seed
```

Demo accounts (password for all: **`password123`**):

| Role | Email |
|---|---|
| Admin | `admin@medibook.com` |
| Doctor (approved) | `ananya@medibook.com` |
| Doctor (pending approval) | `sameer@medibook.com` |
| Patient | `patient@medibook.com` |

> The admin account can only be created by the seed script. Public registration allows only `patient` and `doctor` roles.

### 6. Run the application

```bash
# Terminal 1: backend
cd server
npm run dev        # nodemon with auto-reload  (or: npm start)

# Terminal 2: frontend
cd client
npm run dev
```

### 7. Access URLs

| Service | URL |
|---|---|
| Frontend (React) | <http://localhost:5173> |
| Backend API base | <http://localhost:5000/api> |
| Health check | <http://localhost:5000/api/health> |

### Quick demo flow

1. Log in as **patient** → *Find Doctors* → open Dr. Ananya Sharma → pick a date and slot → **Book**.
2. Log in as **doctor** (`ananya@medibook.com`) → Dashboard → **Confirm** → **Mark completed** → **Add Rx**.
3. Log back in as **patient** → *My Appointments* → read the prescription → **Rate doctor**.
4. Log in as **admin** → approve **Dr. Sameer Khan** → he now appears in the doctor search.

---

## D. Actors / User Roles

| Actor | How the account is created | Responsibilities | Permissions |
|---|---|---|---|
| **Guest** (not logged in) | — | Explore the platform | Browse/search doctors, view doctor profiles, reviews and available slots, register, log in |
| **Patient** | Self-registration (`role: "patient"`) | Find doctors, book and manage own appointments, give feedback | Everything a guest can do **+** book appointments, view/cancel **own** appointments, read own prescriptions, review doctors after a completed visit, edit own profile |
| **Doctor** | Self-registration (`role: "doctor"`); hidden from patients until an admin approves | Maintain practice details and schedule, handle appointment requests, consult and prescribe | Edit professional profile, working days and slots; view **only own** appointments; confirm/reject/complete/cancel them; add prescriptions; view own stats. **Cannot** book appointments or access admin routes |
| **Admin** | Created by the seed script only | Keep the platform trustworthy and running | View platform statistics; approve/revoke doctors; list, search, block/unblock and delete users; view and cancel any appointment; delete reviews. **Cannot** be blocked or deleted |

Authorization is enforced on the server with two middlewares:
- `protect`: verifies the `Authorization: Bearer <token>` header and loads the user (blocked users are rejected).
- `authorize(...roles)`: allows the request only if `req.user.role` is in the list.

---

## E. Actor-Wise API Documentation

**Base URL:** `http://localhost:5000/api` (local) or `https://<your-site>.netlify.app/api` (production)

**Authentication:** protected endpoints need the header
```
Authorization: Bearer <JWT token from /auth/login or /auth/register>
```

**Standard response format**

```json
// Success
{ "success": true, "message": "...", "data": { }, "meta": { "page": 1, "limit": 10, "total": 25, "pages": 3 } }

// Error
{ "success": false, "message": "Validation failed", "errors": [{ "field": "email", "message": "Valid email is required" }] }
```

**Common status codes:** `200` OK · `201` Created · `400` Bad request / validation · `401` Not logged in / invalid token · `403` Wrong role or blocked · `404` Not found · `409` Conflict (duplicate email, slot already booked) · `500` Server error

---

### 🌐 Actor: Guest (Public, no token)

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/health` | API health check | None |
| POST | `/api/auth/register` | Register as patient or doctor | None |
| POST | `/api/auth/login` | Log in and receive a JWT | None |
| GET | `/api/doctors` | List approved doctors (search, filter, sort, paginate) | None |
| GET | `/api/doctors/specializations` | List all specializations | None |
| GET | `/api/doctors/:id` | Get a doctor's public profile | None |
| GET | `/api/doctors/:id/slots?date=YYYY-MM-DD` | Get slots with availability for a date | None |
| GET | `/api/doctors/:id/reviews` | Get reviews for a doctor | None |

#### `POST /api/auth/register`

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | ✅ | max 60 chars |
| `email` | string | ✅ | unique |
| `password` | string | ✅ | min 6 chars |
| `role` | string | ❌ | `patient` (default) or `doctor` |
| `phone`, `gender` | string | ❌ | gender: `male`/`female`/`other` |
| `doctorInfo` | object | doctors only | `specialization` (required), `fees` (required), `qualification`, `experience`, `clinicAddress`, `about`, `availableDays`, `timeSlots` |

**Example request (patient):**
```json
{
  "name": "Rohan Gupta",
  "email": "rohan@example.com",
  "password": "secret123",
  "phone": "9876543210"
}
```

**Example request (doctor):**
```json
{
  "name": "Dr. Meera Joshi",
  "email": "meera@example.com",
  "password": "secret123",
  "role": "doctor",
  "doctorInfo": {
    "specialization": "Dermatologist",
    "qualification": "MBBS, DDVL",
    "experience": 7,
    "fees": 600,
    "clinicAddress": "Sector 15, Gurugram"
  }
}
```

**Example response `201`:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "6750a1f2c3b4d5e6f7a8b9c0",
      "name": "Rohan Gupta",
      "email": "rohan@example.com",
      "role": "patient",
      "phone": "9876543210",
      "isActive": true,
      "createdAt": "2026-12-03T10:15:00.000Z"
    }
  }
}
```
*(For doctors the message is "Doctor registered successfully. Your profile is pending admin approval.")*

#### `POST /api/auth/login`

**Request:**
```json
{ "email": "patient@medibook.com", "password": "password123" }
```
**Response `200`:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "_id": "6750a1f2...", "name": "Rohan Gupta", "email": "patient@medibook.com", "role": "patient" }
  }
}
```
**Error `401`:** `{ "success": false, "message": "Invalid email or password" }`

#### `GET /api/doctors`

| Query param | Example | Description |
|---|---|---|
| `search` | `ananya` | Case-insensitive name search |
| `specialization` | `Cardiologist` | Exact specialization |
| `minFees`, `maxFees` | `300`, `800` | Fee range |
| `sort` | `-rating` | `-rating` (default), `rating`, `fees`, `-fees`, `experience`, `name` |
| `page`, `limit` | `1`, `9` | Pagination (limit max 50) |

**Example:** `GET /api/doctors?specialization=Cardiologist&maxFees=1000&sort=fees&page=1&limit=9`

**Response `200`:**
```json
{
  "success": true,
  "message": "Doctors fetched",
  "data": [
    {
      "_id": "6750b2a1...",
      "name": "Dr. Ananya Sharma",
      "email": "ananya@medibook.com",
      "gender": "female",
      "doctorInfo": {
        "specialization": "Cardiologist",
        "qualification": "MBBS, MD (Cardiology)",
        "experience": 12,
        "fees": 800,
        "clinicAddress": "Heart Care Clinic, Connaught Place, New Delhi",
        "availableDays": ["Mon", "Tue", "Wed", "Thu", "Fri"],
        "timeSlots": ["10:00", "11:00", "12:00", "14:00", "15:00", "16:00"],
        "isApproved": true,
        "rating": 4.5,
        "numReviews": 2
      }
    }
  ],
  "meta": { "page": 1, "limit": 9, "total": 1, "pages": 1 }
}
```

#### `GET /api/doctors/:id/slots?date=2026-12-10`

**Response `200`:**
```json
{
  "success": true,
  "message": "Slots fetched",
  "data": {
    "date": "2026-12-10",
    "day": "Thu",
    "slots": [
      { "time": "10:00", "available": true },
      { "time": "11:00", "available": false },
      { "time": "12:00", "available": true }
    ]
  }
}
```
If the doctor does not work that day, `slots` is an empty array and the message says so.

#### `GET /api/doctors/:id/reviews`

**Response `200`:**
```json
{
  "success": true,
  "message": "Reviews fetched",
  "data": [
    { "_id": "6751...", "rating": 5, "comment": "Very patient and clear.", "patient": { "name": "Rohan Gupta" }, "createdAt": "2026-12-03T12:00:00.000Z" }
  ]
}
```

---

### 👥 Actor: Any logged-in user (Patient, Doctor, Admin)

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/auth/me` | Get own profile | Bearer token |
| PUT | `/api/auth/me` | Update name, phone, gender, dateOfBirth, address | Bearer token |
| PUT | `/api/auth/change-password` | Change password | Bearer token |
| GET | `/api/appointments/:id` | Get one appointment (only if you are its patient, its doctor, or admin) | Bearer token |

#### `PUT /api/auth/me`
**Request:**
```json
{ "name": "Rohan Gupta", "phone": "9876500000", "gender": "male", "dateOfBirth": "1998-05-14", "address": "Delhi, India" }
```
**Response `200`:**
```json
{ "success": true, "message": "Profile updated successfully", "data": { "_id": "6750a1f2...", "name": "Rohan Gupta", "phone": "9876500000", "address": "Delhi, India", "role": "patient" } }
```

#### `PUT /api/auth/change-password`
**Request:** `{ "currentPassword": "password123", "newPassword": "newSecret456" }`
**Response `200`:** `{ "success": true, "message": "Password changed successfully" }`
**Error `400`:** `{ "success": false, "message": "Current password is incorrect" }`

---

### 🧑 Actor: Patient

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/appointments` | Book an appointment | Bearer · role `patient` |
| GET | `/api/appointments/my` | List own appointments (`?status=&page=&limit=`) | Bearer · role `patient` |
| PATCH | `/api/appointments/:id/cancel` | Cancel own pending/confirmed appointment | Bearer · role `patient` (owner) |
| POST | `/api/reviews` | Review a doctor after a completed appointment | Bearer · role `patient` |
| GET | `/api/reviews/my` | List reviews I have written | Bearer · role `patient` |

#### `POST /api/appointments`

| Field | Type | Required | Rules |
|---|---|---|---|
| `doctorId` | ObjectId | ✅ | Must be an approved, active doctor |
| `date` | string | ✅ | `YYYY-MM-DD`, not in the past, must be one of the doctor's working days |
| `timeSlot` | string | ✅ | `HH:mm`, must be one of the doctor's slots and free |
| `reason` | string | ❌ | max 500 chars |

**Example request:**
```json
{
  "doctorId": "6750b2a1c3b4d5e6f7a8b9c1",
  "date": "2026-12-10",
  "timeSlot": "11:00",
  "reason": "Chest pain while climbing stairs"
}
```
**Example response `201`:**
```json
{
  "success": true,
  "message": "Appointment booked successfully",
  "data": {
    "_id": "6751c3d4e5f6a7b8c9d0e1f2",
    "appointmentId": "APT-1001",
    "doctor": "Dr. Ananya Sharma",
    "date": "2026-12-10",
    "timeSlot": "11:00",
    "fees": 800,
    "status": "pending"
  }
}
```
**Error `409`:** `{ "success": false, "message": "This slot is already booked. Please choose another." }`
**Error `400`:** `{ "success": false, "message": "Doctor is not available on Sun" }`

#### `GET /api/appointments/my?status=completed&page=1&limit=8`
**Response `200`:**
```json
{
  "success": true,
  "message": "Appointments fetched",
  "data": [
    {
      "_id": "6751c3d4...",
      "appointmentId": "APT-1001",
      "date": "2026-12-10",
      "timeSlot": "11:00",
      "status": "completed",
      "fees": 800,
      "reason": "Chest pain while climbing stairs",
      "prescription": "Tab. Aspirin 75mg - once daily after lunch x 30 days",
      "doctorNotes": "ECG normal. Follow-up after 1 month.",
      "isReviewed": false,
      "doctor": { "_id": "6750b2a1...", "name": "Dr. Ananya Sharma", "doctorInfo": { "specialization": "Cardiologist", "fees": 800 } },
      "patient": { "_id": "6750a1f2...", "name": "Rohan Gupta", "email": "patient@medibook.com" }
    }
  ],
  "meta": { "page": 1, "limit": 8, "total": 1, "pages": 1 }
}
```

#### `PATCH /api/appointments/:id/cancel`
No body. **Response `200`:**
```json
{ "success": true, "message": "Appointment cancelled", "data": { "_id": "6751c3d4...", "status": "cancelled", "cancelledBy": "patient" } }
```
**Error `400`:** `{ "success": false, "message": "Cannot cancel an appointment that is completed" }`

#### `POST /api/reviews`
**Request:**
```json
{ "appointmentId": "6751c3d4e5f6a7b8c9d0e1f2", "rating": 5, "comment": "Very patient and explained everything clearly." }
```
**Response `201`:**
```json
{
  "success": true,
  "message": "Thank you for your review",
  "data": { "_id": "6752...", "appointment": "6751c3d4...", "doctor": "6750b2a1...", "patient": "6750a1f2...", "rating": 5, "comment": "Very patient and explained everything clearly." }
}
```
**Errors:** `400` appointment not completed · `409` already reviewed

---

### 🩺 Actor: Doctor

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/doctors/me/profile` | Get own doctor profile | Bearer · role `doctor` |
| PUT | `/api/doctors/me/profile` | Update professional details, days and slots | Bearer · role `doctor` |
| GET | `/api/doctors/me/stats` | Dashboard statistics | Bearer · role `doctor` |
| GET | `/api/appointments/doctor` | List own appointments (`?status=&date=&page=&limit=`) | Bearer · role `doctor` |
| PATCH | `/api/appointments/:id/status` | Confirm / reject / complete | Bearer · role `doctor` (own appointment) |
| PATCH | `/api/appointments/:id/prescription` | Add or edit prescription | Bearer · role `doctor` (own appointment) |
| PATCH | `/api/appointments/:id/cancel` | Cancel a pending/confirmed appointment | Bearer · role `doctor` (own appointment) |

#### `PUT /api/doctors/me/profile`
All fields optional.

**Request:**
```json
{
  "specialization": "Cardiologist",
  "qualification": "MBBS, MD (Cardiology)",
  "experience": 12,
  "fees": 900,
  "about": "Interventional cardiologist focused on preventive heart care.",
  "clinicAddress": "Heart Care Clinic, Connaught Place, New Delhi",
  "availableDays": ["Mon", "Wed", "Fri"],
  "timeSlots": ["10:00", "11:00", "12:00", "17:00"]
}
```
**Response `200`:**
```json
{ "success": true, "message": "Doctor profile updated", "data": { "_id": "6750b2a1...", "name": "Dr. Ananya Sharma", "role": "doctor", "doctorInfo": { "fees": 900, "availableDays": ["Mon", "Wed", "Fri"], "timeSlots": ["10:00", "11:00", "12:00", "17:00"], "isApproved": true } } }
```

#### `GET /api/doctors/me/stats`
**Response `200`:**
```json
{
  "success": true,
  "message": "Stats fetched",
  "data": { "pending": 2, "confirmed": 1, "completed": 5, "cancelled": 1, "rejected": 0, "total": 9, "today": 1, "earnings": 4000, "rating": 4.6, "numReviews": 5 }
}
```

#### `GET /api/appointments/doctor?status=pending&date=2026-12-10`
Same shape as the patient list, filtered to the logged-in doctor.

#### `PATCH /api/appointments/:id/status`
Allowed transitions: `pending → confirmed | rejected`, `confirmed → completed`.

**Request:**
```json
{ "status": "confirmed" }
```
**Response `200`:**
```json
{ "success": true, "message": "Appointment confirmed", "data": { "_id": "6751c3d4...", "appointmentId": "APT-1001", "status": "confirmed" } }
```
**Error `400`:** `{ "success": false, "message": "Cannot change status from 'pending' to 'completed'" }`

#### `PATCH /api/appointments/:id/prescription`
Only for `confirmed` or `completed` appointments.

**Request:**
```json
{
  "prescription": "Tab. Aspirin 75mg - once daily after lunch x 30 days\nTab. Atorvastatin 10mg - at night",
  "doctorNotes": "ECG normal. Avoid oily food. Follow-up after 1 month."
}
```
**Response `200`:**
```json
{ "success": true, "message": "Prescription saved", "data": { "_id": "6751c3d4...", "prescription": "Tab. Aspirin 75mg ...", "doctorNotes": "ECG normal. ..." } }
```

---

### 🛡️ Actor: Admin

All routes below require `Authorization: Bearer <admin token>`; any other role gets `403`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/stats` | Platform statistics |
| GET | `/api/admin/users` | List users (`?role=&status=active\|blocked&approved=true\|false&search=&page=&limit=`) |
| PATCH | `/api/admin/users/:id/status` | Block / unblock a user |
| DELETE | `/api/admin/users/:id` | Delete a user and their appointments/reviews |
| GET | `/api/admin/doctors/pending` | Doctors waiting for approval |
| PATCH | `/api/admin/doctors/:id/approval` | Approve or revoke a doctor |
| GET | `/api/admin/appointments` | All appointments (`?status=&date=&page=&limit=`) |
| PATCH | `/api/appointments/:id/cancel` | Cancel any pending/confirmed appointment |
| GET | `/api/admin/reviews` | Latest 100 reviews |
| DELETE | `/api/admin/reviews/:id` | Delete a review (doctor rating is recalculated) |

#### `GET /api/admin/stats`
**Response `200`:**
```json
{
  "success": true,
  "message": "Dashboard stats fetched",
  "data": {
    "users": { "patients": 42, "doctors": 5, "pendingDoctors": 1 },
    "appointments": { "pending": 6, "confirmed": 4, "completed": 20, "cancelled": 3, "rejected": 1, "total": 34 },
    "revenue": 13400,
    "doctorsBySpecialization": [
      { "specialization": "Cardiologist", "count": 1 },
      { "specialization": "Dermatologist", "count": 1 }
    ]
  }
}
```

#### `GET /api/admin/users?role=doctor&status=active&search=sharma&page=1&limit=10`
**Response `200`:**
```json
{
  "success": true,
  "message": "Users fetched",
  "data": [ { "_id": "6750b2a1...", "name": "Dr. Ananya Sharma", "email": "ananya@medibook.com", "role": "doctor", "isActive": true } ],
  "meta": { "page": 1, "limit": 10, "total": 1, "pages": 1 }
}
```

#### `PATCH /api/admin/users/:id/status`
**Request:** `{ "isActive": false }`
**Response `200`:** `{ "success": true, "message": "User blocked", "data": { "_id": "6750a1f2...", "isActive": false } }`
Blocked users cannot log in and their existing tokens stop working.

#### `DELETE /api/admin/users/:id`
**Response `200`:** `{ "success": true, "message": "User deleted successfully" }`
**Error `400`:** `{ "success": false, "message": "Admin accounts cannot be deleted" }`

#### `PATCH /api/admin/doctors/:id/approval`
**Request:** `{ "isApproved": true }`
**Response `200`:**
```json
{ "success": true, "message": "Doctor approved", "data": { "_id": "6750c9...", "name": "Dr. Sameer Khan", "doctorInfo": { "specialization": "Orthopedic", "isApproved": true } } }
```

#### `GET /api/admin/appointments?status=pending`
**Response `200`:**
```json
{
  "success": true,
  "message": "Appointments fetched",
  "data": [
    { "_id": "6751...", "appointmentId": "APT-1004", "date": "2026-12-11", "timeSlot": "15:00", "status": "pending", "fees": 600, "patient": { "name": "Rohan Gupta", "email": "patient@medibook.com" }, "doctor": { "name": "Dr. Rahul Verma", "doctorInfo": { "specialization": "Dermatologist" } } }
  ],
  "meta": { "page": 1, "limit": 10, "total": 1, "pages": 1 }
}
```

#### `DELETE /api/admin/reviews/:id`
**Response `200`:** `{ "success": true, "message": "Review deleted" }`

---

### 📋 Complete endpoint summary

| # | Method | Endpoint | Access |
|---|---|---|---|
| 1 | GET | `/api/health` | Public |
| 2 | POST | `/api/auth/register` | Public |
| 3 | POST | `/api/auth/login` | Public |
| 4 | GET | `/api/auth/me` | Any logged-in |
| 5 | PUT | `/api/auth/me` | Any logged-in |
| 6 | PUT | `/api/auth/change-password` | Any logged-in |
| 7 | GET | `/api/doctors` | Public |
| 8 | GET | `/api/doctors/specializations` | Public |
| 9 | GET | `/api/doctors/:id` | Public |
| 10 | GET | `/api/doctors/:id/slots` | Public |
| 11 | GET | `/api/doctors/:id/reviews` | Public |
| 12 | GET | `/api/doctors/me/profile` | Doctor |
| 13 | PUT | `/api/doctors/me/profile` | Doctor |
| 14 | GET | `/api/doctors/me/stats` | Doctor |
| 15 | POST | `/api/appointments` | Patient |
| 16 | GET | `/api/appointments/my` | Patient |
| 17 | GET | `/api/appointments/doctor` | Doctor |
| 18 | GET | `/api/appointments/:id` | Owner patient / owner doctor / Admin |
| 19 | PATCH | `/api/appointments/:id/cancel` | Owner patient / owner doctor / Admin |
| 20 | PATCH | `/api/appointments/:id/status` | Doctor (owner) |
| 21 | PATCH | `/api/appointments/:id/prescription` | Doctor (owner) |
| 22 | POST | `/api/reviews` | Patient |
| 23 | GET | `/api/reviews/my` | Patient |
| 24 | GET | `/api/admin/stats` | Admin |
| 25 | GET | `/api/admin/users` | Admin |
| 26 | PATCH | `/api/admin/users/:id/status` | Admin |
| 27 | DELETE | `/api/admin/users/:id` | Admin |
| 28 | GET | `/api/admin/doctors/pending` | Admin |
| 29 | PATCH | `/api/admin/doctors/:id/approval` | Admin |
| 30 | GET | `/api/admin/appointments` | Admin |
| 31 | GET | `/api/admin/reviews` | Admin |
| 32 | DELETE | `/api/admin/reviews/:id` | Admin |

---

## 🚀 Deploying to Netlify

The whole project deploys as **one Netlify site**:

| URL | Served by |
|---|---|
| `https://<your-site>.netlify.app/` | React app (static files from `client/dist`) |
| `https://<your-site>.netlify.app/api/...` | Express API running as a **Netlify Function** (`netlify/functions/api.js`) |

Because the frontend and API share one domain, you don't need `VITE_API_URL` or CORS setup in production. Everything is configured in `netlify.toml` at the repository root.

### Step 1: Create the MongoDB Atlas database
Follow [Set up the database → Option B](#5-set-up-the-database). In **Network Access**, allow `0.0.0.0/0`, because Netlify Functions don't have fixed IP addresses.

Seed it once from your computer: put the Atlas URI in `server/.env` and run `npm run seed` inside `server`.

### Step 2: Push to GitHub
```bash
git init
git add .
git commit -m "MediBook capstone project"
git branch -M main
git remote add origin https://github.com/<your-username>/medibook.git
git push -u origin main
```

### Step 3: Create the Netlify site
1. Log in at <https://app.netlify.com> → **Add new site → Import an existing project → GitHub** → pick the repo.
2. Leave **Base directory** empty (the repository root). Netlify reads the build command, publish folder and functions folder from `netlify.toml`:
   - Build command: `npm run build` (installs `server` + `client` dependencies, builds React)
   - Publish directory: `client/dist`
   - Functions directory: `netlify/functions`
3. Under **Environment variables**, add:

| Key | Value |
|---|---|
| `MONGO_URI` | your Atlas connection string |
| `JWT_SECRET` | a long random string |
| `JWT_EXPIRES_IN` | `7d` |
| `NODE_ENV` | `production` |

Do **not** set `VITE_API_URL` on Netlify. In production the app calls `/api` on the same domain.

4. Click **Deploy site**. After it finishes, open:
   - `https://<your-site>.netlify.app/api/health` → should return `{"success":true,"status":"ok"}`
   - `https://<your-site>.netlify.app` → log in with a demo account.

### Using a custom domain
The API automatically trusts Netlify's own site URLs (`URL` and `DEPLOY_PRIME_URL`). If you add a custom domain, add an environment variable `CLIENT_URL=https://www.yourdomain.com` and redeploy.

### Deploying from the command line (optional)
```bash
npm install -g netlify-cli
netlify login
netlify init          # link the folder to a new or existing site
netlify env:set MONGO_URI "mongodb+srv://..."
netlify env:set JWT_SECRET "your_long_secret"
netlify deploy --build --prod
```

### How it works
- `netlify.toml` rewrites `/api/*` to `/.netlify/functions/api/:splat`, and every other path to `index.html` so React Router deep links (for example `/doctors/123`) work on refresh.
- `netlify/functions/api.js` wraps the Express app with **serverless-http** and reuses one cached MongoDB connection between invocations.
- The same Express app still runs normally with `npm run dev` for local development.

### Troubleshooting
| Problem | Fix |
|---|---|
| `/api/health` returns `Database connection failed` | Check `MONGO_URI` and that Atlas Network Access allows `0.0.0.0/0`, then **Deploys → Trigger deploy** |
| Login says `CORS: origin ... not allowed` | You're on a custom domain: add it as `CLIENT_URL` and redeploy |
| 404 when refreshing a page | Make sure `netlify.toml` is at the repository root and Base directory is empty |
| Frontend calls `localhost:5000` | Remove `VITE_API_URL` from Netlify's environment variables and redeploy |
| Function logs | Netlify dashboard → **Logs → Functions → api** |

### Alternative: Vercel
The repo also includes `server/vercel.json` and `client/vercel.json`. To use Vercel instead, create two projects with Root Directory `server` and `client`, set the same env vars on the server project, and set `VITE_API_URL=https://<backend>.vercel.app/api` and the backend's `CLIENT_URL` to the frontend URL.

---

## 📁 Folder Structure

```
medibook/
├── README.md
├── .gitignore
├── netlify.toml                    # Netlify build, functions and redirects
├── package.json                    # Root scripts used by the Netlify build
├── netlify/
│   └── functions/
│       └── api.js                  # Express API as a Netlify Function
├── server/                         # Express REST API
│   ├── api/
│   │   └── index.js                # Vercel serverless entry (alternative host)
│   ├── src/
│   │   ├── app.js                  # Express app: middleware + routes
│   │   ├── server.js               # Local entry (app.listen)
│   │   ├── seed.js                 # Demo data seeder
│   │   ├── config/db.js            # Cached Mongoose connection
│   │   ├── models/                 # User, Appointment, Review
│   │   ├── controllers/            # auth, doctor, appointment, review, admin
│   │   ├── routes/                 # Route definitions + validation rules
│   │   ├── middleware/             # auth (protect/authorize), error + validate
│   │   └── utils/helpers.js        # ApiError, asyncHandler, JWT, pagination
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
└── client/                         # React (Vite) SPA
    ├── public/favicon.svg
    ├── src/
    │   ├── main.jsx                # Router + AuthProvider + Toaster
    │   ├── App.jsx                 # Route table with role guards
    │   ├── index.css               # Global responsive styles
    │   ├── api/axios.js            # Axios instance + interceptors
    │   ├── context/AuthContext.jsx # Global auth state
    │   ├── components/             # Navbar, DoctorCard, shared UI, ProtectedRoute
    │   └── pages/
    │       ├── Home, Login, Register, Doctors, DoctorDetail, Profile, NotFound
    │       ├── patient/MyAppointments.jsx
    │       ├── doctor/DoctorDashboard.jsx, PracticeSettings.jsx
    │       └── admin/AdminDashboard, ManageDoctors, ManageUsers, AllAppointments, ManageReviews
    ├── .env.example
    ├── vercel.json
    └── package.json
```

---

## 🗄️ Database Design

```
┌─────────────────────────┐        ┌──────────────────────────┐        ┌───────────────────────┐
│ User                    │ 1    * │ Appointment              │ 1    1 │ Review                │
│─────────────────────────│◄───────│──────────────────────────│◄───────│───────────────────────│
│ _id                     │patient │ _id, appointmentId       │        │ _id                   │
│ name, email (unique)    │doctor  │ patient → User           │        │ appointment (unique)  │
│ password (bcrypt hash)  │        │ doctor  → User           │        │ patient → User        │
│ role: patient|doctor|   │        │ date (YYYY-MM-DD)        │        │ doctor  → User        │
│       admin             │        │ timeSlot (HH:mm)         │        │ rating 1–5, comment   │
│ phone, gender, DOB,     │        │ status, fees, reason     │        └───────────────────────┘
│ address, isActive       │        │ prescription, doctorNotes│
│ doctorInfo {            │        │ cancelledBy, isReviewed  │
│   specialization, fees, │        └──────────────────────────┘
│   experience, about,    │   Unique partial index on (doctor, date, timeSlot)
│   availableDays[],      │   where status ∈ {pending, confirmed, completed}
│   timeSlots[],          │   → a slot can never be double-booked, but can be
│   isApproved, rating,   │     re-booked after a cancellation/rejection.
│   numReviews }          │
└─────────────────────────┘
```

---

## ✅ Web Development 3 Concepts Implemented

| Concept | Where it is used |
|---|---|
| RESTful API design (resources, HTTP verbs, status codes) | `server/src/routes/*` |
| MVC architecture | `models/`, `controllers/`, `routes/` |
| Express middleware (custom + third-party) | `middleware/auth.js`, `middleware/error.js`, helmet, cors, morgan |
| MongoDB CRUD with Mongoose | All controllers |
| Schema validation, enums, sub-documents | `models/User.js` (`doctorInfo`) |
| Relationships & `populate()` | Appointment → patient/doctor, Review → patient/doctor |
| Indexes (unique, compound, partial) | `Appointment` slot index, `User` email |
| Mongoose hooks (pre/post) & statics | Password hashing, appointment ID, rating recalculation |
| Aggregation pipeline | Admin & doctor stats, average rating |
| Authentication (JWT) & password hashing (bcrypt) | `authController.js`, `models/User.js` |
| Role-based authorization | `authorize('admin')`, etc. |
| Input validation | `express-validator` in every route file |
| Centralized error handling | `middleware/error.js`, `ApiError`, `asyncHandler` |
| Search, filter, sort, pagination | `GET /api/doctors`, admin lists |
| Environment variables / config | `.env`, `dotenv`, `import.meta.env` |
| React components, props, hooks | All of `client/src` |
| React Router (nested, protected, role routes) | `App.jsx`, `ProtectedRoute` |
| Global state with Context API | `AuthContext.jsx` |
| API integration with Axios + interceptors | `api/axios.js` |
| Controlled forms & client-side validation | Register, Profile, Practice Settings |
| Responsive design | `index.css` media queries |
| Deployment (serverless + static hosting) | `netlify.toml`, `netlify/functions/api.js` |

---

## 👨‍💻 Team / Contribution

| Member | Contribution |
|---|---|
| _Your name_ | _e.g. Backend: models, auth, appointments API_ |
| _Member 2_ | _e.g. Frontend: patient & doctor dashboards_ |
| _Member 3_ | _e.g. Admin module, deployment, documentation_ |

## 📄 License

This project was built for academic purposes as part of the Web Development 3 capstone.
