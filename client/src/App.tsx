import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyPage } from './pages/VerifyPage';
import { ReportProblemPage } from './pages/ReportProblemPage';
import { MyReportsPage } from './pages/MyReportsPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { RecyclingPointsPage } from './pages/RecyclingPointsPage';
import { MapPage } from './pages/MapPage';
import { WorkerDashboard } from './pages/WorkerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { SchedulesPage } from './pages/SchedulesPage';
import { ReportsQueuePage } from './pages/ReportsQueuePage';
import { DashboardPage } from './pages/DashboardPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { NavBar } from './components/NavBar';
import { TasksPage } from './pages/TasksPage';
import { PointsBinsPage } from './pages/PointsBinsPage';
import './App.css';
import './design.css';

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
            <Route path="/reporter" element={<Navigate to="/my-reports" replace />} />
            <Route
              path="/my-reports"
              element={
                <ProtectedRoute roles={['STUDENT_STAFF']}>
                  <MyReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-reports/:id"
              element={
                <ProtectedRoute roles={['STUDENT_STAFF']}>
                  <MyReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/report"
              element={
                <ProtectedRoute roles={['STUDENT_STAFF']}>
                  <ReportProblemPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/leaderboard"
              element={
                <ProtectedRoute roles={['STUDENT_STAFF']}>
                  <LeaderboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recycling-points"
              element={
                <ProtectedRoute>
                  <RecyclingPointsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/map"
              element={
                <ProtectedRoute>
                  <MapPage />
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
              path="/worker/upcoming"
              element={
                <ProtectedRoute roles={['WORKER']}>
                  <WorkerDashboard view="upcoming" />
                </ProtectedRoute>
              }
            />
            <Route path="/officer" element={<Navigate to="/dashboard" replace />} />
            <Route
              path="/tasks"
              element={
                <ProtectedRoute roles={['OFFICER', 'ADMIN']}>
                  <TasksPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/points"
              element={
                <ProtectedRoute roles={['OFFICER', 'ADMIN']}>
                  <PointsBinsPage />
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
              path="/dashboard"
              element={
                <ProtectedRoute roles={['OFFICER', 'ADMIN']}>
                  <DashboardPage />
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
