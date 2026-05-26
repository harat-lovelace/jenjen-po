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

    // Initialize orders if not exist
    const orders = localStorage.getItem('orders');
    if (!orders) {
      const oneDayMs = 24 * 60 * 60 * 1000;
      const now = Date.now();
      const demoOrders = [
        {
          id: 'LDY-0001',
          customerName: 'Customer Demo',
          contactNumber: '09123456789',
          laundryType: 'wash-fold',
          weight: '4.5',
          specialInstructions: 'Please use mild detergent and separate whites.',
          userId: 'USER-001',
          userEmail: 'customer@demo.com',
          status: 'Washing',
          createdAt: new Date(now - oneDayMs).toISOString(),
          estimatedPickup: new Date(now + 2 * oneDayMs).toLocaleDateString(),
          notificationRead: false,
        },
        {
          id: 'LDY-0002',
          customerName: 'Customer Demo',
          contactNumber: '09123456789',
          laundryType: 'dry-clean',
          weight: '2.0',
          specialInstructions: 'Delicate dress shirt. Hang dry.',
          userId: 'USER-001',
          userEmail: 'customer@demo.com',
          status: 'Ready for Pickup',
          createdAt: new Date(now - 2 * oneDayMs).toISOString(),
          estimatedPickup: new Date(now).toLocaleDateString(),
          notificationRead: false,
        },
        {
          id: 'LDY-0003',
          customerName: 'Customer Demo',
          contactNumber: '09123456789',
          laundryType: 'express',
          weight: '3.0',
          specialInstructions: 'Express service requested.',
          userId: 'USER-001',
          userEmail: 'customer@demo.com',
          status: 'Ready for Pickup',
          createdAt: new Date(now - 3 * oneDayMs).toISOString(),
          estimatedPickup: new Date(now - 2 * oneDayMs).toLocaleDateString(),
          notificationRead: true,
        }
      ];
      localStorage.setItem('orders', JSON.stringify(demoOrders));
      localStorage.setItem('orderCount', '3');
    }

    // Initialize bookings if not exist
    const bookings = localStorage.getItem('bookings');
    if (!bookings) {
      const oneDayMs = 24 * 60 * 60 * 1000;
      const now = Date.now();
      const nextMonday = new Date(now + 3 * oneDayMs).toISOString().split('T')[0];
      const nextFriday = new Date(now + 6 * oneDayMs).toISOString().split('T')[0];
      const demoBookings = [
        {
          date: nextMonday,
          time: '10:00 AM',
          serviceType: 'pickup',
          userId: 'USER-001',
          userName: 'Customer Demo',
          userEmail: 'customer@demo.com',
          status: 'pending',
          createdAt: new Date(now - 12 * 60 * 60 * 1000).toISOString(),
        },
        {
          date: nextFriday,
          time: '02:00 PM',
          serviceType: 'dropoff',
          userId: 'USER-001',
          userName: 'Customer Demo',
          userEmail: 'customer@demo.com',
          status: 'accepted',
          createdAt: new Date(now - oneDayMs).toISOString(),
        }
      ];
      localStorage.setItem('bookings', JSON.stringify(demoBookings));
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