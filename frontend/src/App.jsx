import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useAppSettings } from './context/AppSettingsContext';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import PatientDashboard from './pages/Patient/Dashboard';
import DoctorDashboard from './pages/Doctor/Dashboard';
import SearchDoctors from './pages/Booking/SearchDoctors';
import BookAppointment from './pages/Booking/BookAppointment';
import AIChecker from './pages/Patient/AIChecker';
import HealthRecords from './pages/Patient/HealthRecords';
import PatientProfile from './pages/Patient/Profile';
import FamilyProfiles from './pages/Patient/FamilyProfiles';
import MedicineFinder from './pages/Patient/MedicineFinder';
import NearbyPharmacies from './pages/Patient/NearbyPharmacies';
import DoctorProfile from './pages/Doctor/DoctorProfile';
import DoctorAvailability from './pages/Doctor/Availability';
import Earnings from './pages/Doctor/Earnings';
import ChatPage from './pages/Chat/ChatPage';
import VideoCallPage from './pages/Chat/VideoCallPage';
import EmergencyButton from './components/EmergencyButton';

function App() {
  const { user } = useAuth();
  const { lowBandwidth } = useAppSettings();

  return (
    <div className={lowBandwidth ? 'low-bandwidth' : ''}>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={user ? <Navigate to={user.role === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard'} replace /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />
        <Route path="/doctors" element={<SearchDoctors />} />

        {/* Patient routes */}
        <Route path="/patient/dashboard" element={<ProtectedRoute><RoleRoute role="patient"><PatientDashboard /></RoleRoute></ProtectedRoute>} />
        <Route path="/patient/profile" element={<ProtectedRoute><RoleRoute role="patient"><PatientProfile /></RoleRoute></ProtectedRoute>} />
        <Route path="/patient/records" element={<ProtectedRoute><RoleRoute role="patient"><HealthRecords /></RoleRoute></ProtectedRoute>} />
        <Route path="/patient/family" element={<ProtectedRoute><RoleRoute role="patient"><FamilyProfiles /></RoleRoute></ProtectedRoute>} />
        <Route path="/patient/medicines" element={<ProtectedRoute><MedicineFinder /></ProtectedRoute>} />
        <Route path="/patient/pharmacies" element={<ProtectedRoute><NearbyPharmacies /></ProtectedRoute>} />
        <Route path="/patient/ai-checker" element={<ProtectedRoute><AIChecker /></ProtectedRoute>} />
        <Route path="/book/:doctorId" element={<ProtectedRoute><BookAppointment /></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
        <Route path="/video/:appointmentId" element={<ProtectedRoute><VideoCallPage /></ProtectedRoute>} />

        {/* Doctor routes */}
        <Route path="/doctor/dashboard" element={<ProtectedRoute><RoleRoute role="doctor"><DoctorDashboard /></RoleRoute></ProtectedRoute>} />
        <Route path="/doctor/profile" element={<ProtectedRoute><RoleRoute role="doctor"><DoctorProfile /></RoleRoute></ProtectedRoute>} />
        <Route path="/doctor/availability" element={<ProtectedRoute><RoleRoute role="doctor"><DoctorAvailability /></RoleRoute></ProtectedRoute>} />
        <Route path="/doctor/earnings" element={<ProtectedRoute><RoleRoute role="doctor"><Earnings /></RoleRoute></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Global emergency button - shown to logged-in users */}
      {user && <EmergencyButton />}
    </div>
  );
}

export default App;
