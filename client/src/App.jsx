import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Public Landing Page
import LandingPage from './pages/LandingPage';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfile from './pages/student/Profile';
import StudentJobs from './pages/student/Jobs';
import StudentJobDetails from './pages/student/JobDetails';
import StudentApplications from './pages/student/Applications';
import StudentInterviews from './pages/student/Interviews';
import StudentNotifications from './pages/student/Notifications';

// Recruiter Pages
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import CompanyProfile from './pages/recruiter/CompanyProfile';
import CreateJob from './pages/recruiter/CreateJob';
import RecruiterApplicants from './pages/recruiter/Applicants';
import RecruiterInterviews from './pages/recruiter/InterviewManagement';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminStudents from './pages/admin/Students';
import AdminCompanies from './pages/admin/Companies';
import AdminDrives from './pages/admin/Drives';
import AdminApplications from './pages/admin/Applications';
import AdminInterviews from './pages/admin/Interviews';
import AdminReports from './pages/admin/Reports';

const RootRoute = () => {
  const { isAuthenticated, role, getDashboardPath, loading } = useAuth();
  if (loading) return null;
  return <LandingPage />;
};

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#0f172a',
                color: '#f8fafc',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                borderRadius: '16px',
                fontSize: '12px',
                fontWeight: 600,
              },
            }}
          />

          <Routes>
            {/* Public Landing Page & Auth Routes */}
            <Route path="/" element={<RootRoute />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Student Protected Portal */}
            <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
              <Route element={<Layout />}>
                <Route path="/student/dashboard" element={<StudentDashboard />} />
                <Route path="/student/profile" element={<StudentProfile />} />
                <Route path="/student/jobs" element={<StudentJobs />} />
                <Route path="/student/jobs/:id" element={<StudentJobDetails />} />
                <Route path="/student/applications" element={<StudentApplications />} />
                <Route path="/student/interviews" element={<StudentInterviews />} />
                <Route path="/student/notifications" element={<StudentNotifications />} />
              </Route>
            </Route>

            {/* Recruiter Protected Portal */}
            <Route element={<ProtectedRoute allowedRoles={['RECRUITER']} />}>
              <Route element={<Layout />}>
                <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
                <Route path="/recruiter/company" element={<CompanyProfile />} />
                <Route path="/recruiter/create-job" element={<CreateJob />} />
                <Route path="/recruiter/applicants" element={<RecruiterApplicants />} />
                <Route path="/recruiter/interviews" element={<RecruiterInterviews />} />
              </Route>
            </Route>

            {/* Admin Protected Portal */}
            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route element={<Layout />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/students" element={<AdminStudents />} />
                <Route path="/admin/companies" element={<AdminCompanies />} />
                <Route path="/admin/drives" element={<AdminDrives />} />
                <Route path="/admin/applications" element={<AdminApplications />} />
                <Route path="/admin/interviews" element={<AdminInterviews />} />
                <Route path="/admin/reports" element={<AdminReports />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<RootRoute />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
