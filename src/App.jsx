import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import BookingModal from './components/Modal';
import Login from './pages/Login';
import Register from './pages/Register';
import FlightSearch from './pages/FlightSearch';
import Bookings from './pages/Bookings';
import api from './api';

// Protected Route Component
function ProtectedRoute({ user, loading, children }) {
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Cargando...</p>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [modalBooking, setModalBooking] = useState(null);

  // Check for active token on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          // Verify token and fetch current user profile
          const res = await api.get('/users/current');
          setUser(res.data);
        } catch (err) {
          console.error('Invalid token or server down:', err);
          // Only clear if the response is unauthorized, otherwise keep it (server might be down)
          if (err.response?.status === 401 || err.response?.status === 403) {
            localStorage.removeItem('token');
            setUser(null);
          }
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const handleLoginSuccess = (token, userData) => {
    setUser(userData);
  };

  const handleLogout = (navigate) => {
    localStorage.removeItem('token');
    setUser(null);
    showToast('Sesión cerrada correctamente.', 'success');
    navigate('/login');
  };

  const handleBookingSuccess = (bookingDetails) => {
    setModalBooking(bookingDetails);
  };

  const handleCloseModal = () => {
    setModalBooking(null);
  };

  return (
    <BrowserRouter>
      <div className="app-container">
        <Navbar user={user} onLogout={handleLogout} />
        
        <main className="main-content">
          <Routes>
            {/* Public Flight Search (Home) */}
            <Route 
              path="/" 
              element={
                <FlightSearch 
                  user={user} 
                  showToast={showToast} 
                  onBookingSuccess={handleBookingSuccess} 
                />
              } 
            />
            
            {/* Auth Routes (Redirect to / if already logged in) */}
            <Route 
              path="/login" 
              element={
                user ? (
                  <Navigate to="/" replace />
                ) : (
                  <Login 
                    onLoginSuccess={handleLoginSuccess} 
                    showToast={showToast} 
                  />
                )
              } 
            />
            <Route 
              path="/register" 
              element={
                user ? (
                  <Navigate to="/" replace />
                ) : (
                  <Register 
                    showToast={showToast} 
                  />
                )
              } 
            />

            {/* Protected Bookings Route */}
            <Route 
              path="/bookings" 
              element={
                <ProtectedRoute user={user} loading={loading}>
                  <Bookings 
                    user={user} 
                    showToast={showToast} 
                  />
                </ProtectedRoute>
              } 
            />

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Global Toast Notification System */}
        {toast && (
          <div className="toasts-container">
            <Toast 
              message={toast.message} 
              type={toast.type} 
              onClose={() => setToast(null)} 
            />
          </div>
        )}

        {/* Booking Confirmation Boarding Pass Modal */}
        {modalBooking && (
          <BookingModal 
            bookingDetails={modalBooking} 
            onClose={handleCloseModal} 
          />
        )}
      </div>
    </BrowserRouter>
  );
}
