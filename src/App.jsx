import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Auth pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard';
import BookRoom from './pages/student/BookRoom';
import MyBooking from './pages/student/MyBooking';
import SubmitComplaint from './pages/student/SubmitComplaint';
import MyComplaints from './pages/student/MyComplaints';
import MyAttendance from './pages/student/MyAttendance';

// Warden pages
import WardenDashboard from './pages/warden/WardenDashboard';
import ManageRooms from './pages/warden/ManageRooms';
import BookingRequests from './pages/warden/BookingRequests';
import Attendance from './pages/warden/Attendance';
import WardenComplaints from './pages/warden/WardenComplaints';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageHostels from './pages/admin/ManageHostels';
import AllStudents from './pages/admin/AllStudents';
import AllAllocations from './pages/admin/AllAllocations';
import AdminComplaints from './pages/admin/AdminComplaints';

// Smart redirect component — sends user to their role's dashboard after login
const RoleRedirect = () => {
  const { currentUser, userData, loading, logoutUser: logout } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) return <Navigate to="/login" replace />;

  // Auth succeeded but no Firestore profile found — show recovery screen
  if (!userData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white rounded-2xl shadow-lg border border-red-100 p-8 max-w-md w-full text-center">
          <svg className="w-16 h-16 text-amber-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Profile Not Found</h2>
          <p className="text-gray-500 text-sm mb-2">
            You are logged in as <strong>{currentUser.email}</strong> but your profile doesn't exist in the database.
          </p>
          <p className="text-gray-400 text-xs mb-6">
            This usually means your account was not fully registered.
            Please create a new account with the Register page.
          </p>
          <div className="flex flex-col gap-3">
            <a href="/register" className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition">
              Register a new account
            </a>
            <a href="/login" onClick={async () => { const { logoutUser } = await import('./services/authService'); await logoutUser(); }}
              className="bg-gray-100 text-gray-700 px-6 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition">
              Sign out &amp; go to login
            </a>
          </div>
        </div>
      </div>
    );
  }

  const roleHome = { student: '/student', warden: '/warden', admin: '/admin' };
  const dest = roleHome[userData.role];
  if (!dest) return <Navigate to="/login" replace />;
  return <Navigate to={dest} replace />;
};


function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Smart redirect from root */}
          <Route path="/" element={<RoleRedirect />} />
          <Route path="/dashboard" element={<RoleRedirect />} />

          {/* Student routes */}
          <Route path="/student" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/book-room" element={<ProtectedRoute allowedRoles={['student']}><BookRoom /></ProtectedRoute>} />
          <Route path="/student/my-booking" element={<ProtectedRoute allowedRoles={['student']}><MyBooking /></ProtectedRoute>} />
          <Route path="/student/submit-complaint" element={<ProtectedRoute allowedRoles={['student']}><SubmitComplaint /></ProtectedRoute>} />
          <Route path="/student/my-complaints" element={<ProtectedRoute allowedRoles={['student']}><MyComplaints /></ProtectedRoute>} />
          <Route path="/student/my-attendance" element={<ProtectedRoute allowedRoles={['student']}><MyAttendance /></ProtectedRoute>} />

          {/* Warden routes */}
          <Route path="/warden" element={<ProtectedRoute allowedRoles={['warden']}><WardenDashboard /></ProtectedRoute>} />
          <Route path="/warden/manage-rooms" element={<ProtectedRoute allowedRoles={['warden']}><ManageRooms /></ProtectedRoute>} />
          <Route path="/warden/booking-requests" element={<ProtectedRoute allowedRoles={['warden']}><BookingRequests /></ProtectedRoute>} />
          <Route path="/warden/attendance" element={<ProtectedRoute allowedRoles={['warden']}><Attendance /></ProtectedRoute>} />
          <Route path="/warden/complaints" element={<ProtectedRoute allowedRoles={['warden']}><WardenComplaints /></ProtectedRoute>} />

          {/* Admin routes */}
          <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/hostels" element={<ProtectedRoute allowedRoles={['admin']}><ManageHostels /></ProtectedRoute>} />
          <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['admin']}><AllStudents /></ProtectedRoute>} />
          <Route path="/admin/allocations" element={<ProtectedRoute allowedRoles={['admin']}><AllAllocations /></ProtectedRoute>} />
          <Route path="/admin/complaints" element={<ProtectedRoute allowedRoles={['admin']}><AdminComplaints /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
