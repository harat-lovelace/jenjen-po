import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import { AuthProvider } from './components/AuthContext';
import Navigation from './components/Navigation';
import LandingPage from './components/LandingPage';
import OrderPage from './components/OrderPage';
import TrackingPage from './components/TrackingPage';
import SchedulePage from './components/SchedulePage';
import AdminDashboard from './components/AdminDashboard';
import AdminOrderManagement from './components/AdminOrderManagement';
import AdminScheduleManagement from './components/AdminScheduleManagement';
import CustomerDashboard from './components/CustomerDashboard';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import ProtectedRoute from './components/ProtectedRoute';

function InitializeDemo() {
  useEffect(() => {
    const users = localStorage.getItem('users');
    if (!users) {
      const demoUsers = [
        {
          id: 'USER-001',
          name: 'Customer Demo',
          email: 'customer@demo.com',
          password: 'password123',
          role: 'customer'
        },
        {
          id: 'USER-002',
          name: 'Admin User',
          email: 'admin@demo.com',
          password: 'admin123',
          role: 'admin'
        }
      ];
      localStorage.setItem('users', JSON.stringify(demoUsers));
    }
  }, []);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <InitializeDemo />
        <div className="min-h-screen bg-background">
          <Navigation />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Customer Routes - Protected */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <CustomerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/order"
              element={
                <ProtectedRoute>
                  <OrderPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/schedule"
              element={
                <ProtectedRoute>
                  <SchedulePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/track"
              element={
                <ProtectedRoute>
                  <TrackingPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes - Protected */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminOrderManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/schedule"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminScheduleManagement />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}