import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';

// Protection Middleware
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

// Traveler Pages
import HomePage from './pages/HomePage';
import DestinationsPage from './pages/DestinationsPage';
import DestinationDetailPage from './pages/DestinationDetailPage';
import HotelsPage from './pages/HotelsPage';
import HotelDetailPage from './pages/HotelDetailPage';
import BookingCheckoutPage from './pages/BookingCheckoutPage';
import GuidesPage from './pages/GuidesPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import UserDashboardPage from './pages/UserDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

// Admin Control Panel Pages
import AdminDashboardPage from './admin/AdminDashboardPage';
import AdminUsersPage from './admin/AdminUsersPage';
import AdminBookingsPage from './admin/AdminBookingsPage';
import AdminAnalyticsPage from './admin/AdminAnalyticsPage';
import AdminFeedbackPage from './admin/AdminFeedbackPage';
import AdminSettingsPage from './admin/AdminSettingsPage';

// Global Styles
import './styles/global.css';

function App() {
  return (
    <Router>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Traveler Public & Protected Pages (MainLayout) */}
            <Route
              path="/"
              element={
                <MainLayout>
                  <HomePage />
                </MainLayout>
              }
            />

            <Route
              path="/destinations"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <DestinationsPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/destinations/:slugOrId"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <DestinationDetailPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/hotels"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <HotelsPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/hotels/:id"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <HotelDetailPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/guides"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <GuidesPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/login"
              element={
                <MainLayout>
                  <LoginPage />
                </MainLayout>
              }
            />

            <Route
              path="/register"
              element={
                <MainLayout>
                  <RegisterPage />
                </MainLayout>
              }
            />

            <Route
              path="/forgot-password"
              element={
                <MainLayout>
                  <ForgotPasswordPage />
                </MainLayout>
              }
            />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <UserDashboardPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/booking/checkout"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <BookingCheckoutPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Admin Control Panel Routes (AdminLayout) */}
            <Route
              path="/admin"
              element={<Navigate to="/admin/dashboard" replace />}
            />

            <Route
              path="/admin/dashboard"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminDashboardPage />
                  </AdminLayout>
                </AdminRoute>
              }
            />

            <Route
              path="/admin/users"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminUsersPage />
                  </AdminLayout>
                </AdminRoute>
              }
            />

            <Route
              path="/admin/bookings"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminBookingsPage />
                  </AdminLayout>
                </AdminRoute>
              }
            />

            <Route
              path="/admin/analytics"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminAnalyticsPage />
                  </AdminLayout>
                </AdminRoute>
              }
            />

            <Route
              path="/admin/feedback"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminFeedbackPage />
                  </AdminLayout>
                </AdminRoute>
              }
            />

            <Route
              path="/admin/settings"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <AdminSettingsPage />
                  </AdminLayout>
                </AdminRoute>
              }
            />

            {/* 404 Not Found Catch-All */}
            <Route
              path="*"
              element={
                <MainLayout>
                  <NotFoundPage />
                </MainLayout>
              }
            />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </Router>
  );
}

export default App;
