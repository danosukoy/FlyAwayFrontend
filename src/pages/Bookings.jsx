import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, Calendar, ShieldAlert, Award, FileText, Ticket, ArrowRight } from 'lucide-react';
import api from '../api';

export default function Bookings({ user, showToast }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchBookings();
  }, [user]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      // Get booking IDs from localStorage
      const localBookingIds = JSON.parse(localStorage.getItem('my_bookings') || '[]');
      
      if (localBookingIds.length === 0) {
        setBookings([]);
        setLoading(false);
        return;
      }

      // Fetch details for all bookings in parallel
      const promises = localBookingIds.map(async (id) => {
        try {
          const res = await api.get(`/flights/book/${id}`);
          return res.data;
        } catch (err) {
          console.error(`Failed to fetch booking #${id}:`, err);
          // Return null if booking no longer exists in backend (e.g. backend restarted)
          return null;
        }
      });

      const results = await Promise.all(promises);
      
      // Filter out nulls (failed loads or no longer exists) and sort by booking date desc
      const validBookings = results.filter(b => b !== null);
      
      // Clean up localStorage if some bookings were deleted on the backend
      const validIds = validBookings.map(b => b.id);
      localStorage.setItem('my_bookings', JSON.stringify(validIds));
      
      setBookings(validBookings);
    } catch (err) {
      console.error(err);
      showToast('Error al cargar tus reservas.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const formatTime = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleTimeString('es-PE', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    } catch {
      return '';
    }
  };

  const formatBookingDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('es-PE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '4px' }}>Mis Reservas</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Revisa los detalles y el estado de tus vuelos programados.
          </p>
        </div>
        <button className="btn btn-secondary" onClick={fetchBookings} disabled={loading}>
          Actualizar
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <div className="user-avatar" style={{ width: '40px', height: '40px', margin: '0 auto 16px', animation: 'spin 1s linear infinite' }}></div>
          <p style={{ color: 'var(--text-secondary)' }}>Cargando itinerarios...</p>
        </div>
      ) : bookings.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {bookings.map((booking) => (
            <div key={booking.id} className="card" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
              {/* Decorative side color strip */}
              <div style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: '6px',
                background: 'linear-gradient(to bottom, var(--primary), var(--secondary))'
              }}></div>

              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'rgba(37, 99, 235, 0.08)',
                    border: '1px solid rgba(37, 99, 235, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--primary)'
                  }}>
                    <Ticket size={24} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="flight-number-badge">{booking.flightNumber}</span>
                      <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>
                        {booking.flightNumber.substring(0, 2)}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Reserva #{booking.id} · Creada el {formatBookingDate(booking.bookingDate)}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Salida</div>
                    <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '2px' }}>
                      {formatTime(booking.estDepartureTime)}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {formatDate(booking.estDepartureTime)}
                    </div>
                  </div>

                  <div style={{ color: 'var(--text-muted)' }}>
                    <ArrowRight size={18} />
                  </div>

                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Llegada</div>
                    <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', marginTop: '2px' }}>
                      {formatTime(booking.estArrivalTime)}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {formatDate(booking.estArrivalTime)}
                    </div>
                  </div>
                </div>

                <div>
                  <span className="seats-badge high" style={{ fontSize: '12px' }}>
                    Confirmado
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <ShieldAlert className="empty-icon" />
          <h3 className="empty-title">Aún no tienes reservas</h3>
          <p className="empty-desc" style={{ marginBottom: '20px' }}>
            Cuando reserves un vuelo, este aparecerá aquí con todos los detalles de tu itinerario.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Buscar Vuelos
          </button>
        </div>
      )}

      {/* Styled animation for loader */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
