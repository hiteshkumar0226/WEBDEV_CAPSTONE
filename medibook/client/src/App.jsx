import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import { ProtectedRoute } from './components/common';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Doctors from './pages/Doctors';
import DoctorDetail from './pages/DoctorDetail';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

import MyAppointments from './pages/patient/MyAppointments';

import DoctorDashboard from './pages/doctor/DoctorDashboard';
import PracticeSettings from './pages/doctor/PracticeSettings';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageDoctors from './pages/admin/ManageDoctors';
import ManageUsers from './pages/admin/ManageUsers';
import AllAppointments from './pages/admin/AllAppointments';
import ManageReviews from './pages/admin/ManageReviews';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container page">
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/doctors/:id" element={<DoctorDetail />} />

          {/* Any logged-in user */}
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/* Patient */}
          <Route
            path="/my-appointments"
            element={<ProtectedRoute roles={['patient']}><MyAppointments /></ProtectedRoute>}
          />

          {/* Doctor */}
          <Route
            path="/doctor/dashboard"
            element={<ProtectedRoute roles={['doctor']}><DoctorDashboard /></ProtectedRoute>}
          />
          <Route
            path="/doctor/profile"
            element={<ProtectedRoute roles={['doctor']}><PracticeSettings /></ProtectedRoute>}
          />

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/doctors" element={<ProtectedRoute roles={['admin']}><ManageDoctors /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><ManageUsers /></ProtectedRoute>} />
          <Route
            path="/admin/appointments"
            element={<ProtectedRoute roles={['admin']}><AllAppointments /></ProtectedRoute>}
          />
          <Route path="/admin/reviews" element={<ProtectedRoute roles={['admin']}><ManageReviews /></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container">© {new Date().getFullYear()} MediBook · Web Development 3 Capstone Project</div>
      </footer>
    </>
  );
}
