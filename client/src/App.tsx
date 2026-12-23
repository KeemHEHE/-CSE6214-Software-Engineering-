import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyPage } from './pages/VerifyPage';
import { ReporterDashboard } from './pages/ReporterDashboard';
import { WorkerDashboard } from './pages/WorkerDashboard';
import { OfficerDashboard } from './pages/OfficerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { SchedulesPage } from './pages/SchedulesPage';
import { ReportsQueuePage } from './pages/ReportsQueuePage';
import { DashboardPage } from './pages/DashboardPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { NotificationBell } from './components/NotificationBell';
import './App.css';

function NavBar() {
  const { user, logout } = useAuth();
  return (
    <nav>
      <span>Campus Recycling</span>
      {user && (user.role === 'OFFICER' || user.role === 'ADMIN') && (
        <>
          {user.role === 'OFFICER' && <Link to="/officer">Console</Link>}
          <Link to="/dashboard">Dashboard</Link>
          {user.role === 'ADMIN' && <Link to="/admin">Users</Link>}
          <Link to="/reports">Reports</Link>
          <Link to="/schedules">Schedules</Link>
        </>
      )}
      {user && <NotificationBell />}
      {user && <Link to="/profile">Profile</Link>}
      {user && (
        <button type="button" onClick={logout}>
          Logout
        </button>
      )}
      {!user && <Link to="/login">Login</Link>}
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify" element={<VerifyPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reporter"
              element={
                <ProtectedRoute roles={['STUDENT_STAFF']}>
                  <ReporterDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker"
              element={
                <ProtectedRoute roles={['WORKER']}>
                  <WorkerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/officer"
              element={
                <ProtectedRoute roles={['OFFICER']}>
                  <OfficerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute roles={['OFFICER', 'ADMIN']}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute roles={['OFFICER', 'ADMIN']}>
                  <ReportsQueuePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports/:id"
              element={
                <ProtectedRoute roles={['OFFICER', 'ADMIN']}>
                  <ReportsQueuePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/schedules"
              element={
                <ProtectedRoute roles={['OFFICER', 'ADMIN']}>
                  <SchedulesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}
