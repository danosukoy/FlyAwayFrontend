import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plane, Calendar, ShieldAlert, Award, Clock } from 'lucide-react';
import api from '../api';

export default function FlightSearch({ user, showToast, onBookingSuccess }) {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [bookingFlightId, setBookingFlightId] = useState(null);
  
  // Search Form State
  const [searchParams, setSearchParams] = useState({
    flightNumber: '',
    airlineName: '',
    estDepartureTimeFrom: '',
    estDepartureTimeTo: '',
  });

  const navigate = useNavigate();

  // Load flights on mount
  useEffect(() => {
    fetchFlights();
  }, []);

  const handleChange = (e) => {
    setSearchParams({
      ...searchParams,
      [e.target.name]: e.target.value,
    });
  };

  const convertToISO = (dateTimeLocal) => {
    if (!dateTimeLocal) return '';
    try {
      // datetime-local is YYYY-MM-DDTHH:mm
      // Convert to YYYY-MM-DDTHH:mm:00Z
      const date = new Date(dateTimeLocal);
      return date.toISOString();
    } catch {
      return '';
    }
  };

  const fetchFlights = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const params = {};
      if (searchParams.flightNumber.trim()) {
        params.flightNumber = searchParams.flightNumber.trim();
      }
      if (searchParams.airlineName.trim()) {
        params.airlineName = searchParams.airlineName.trim();
      }
      if (searchParams.estDepartureTimeFrom) {
        params.estDepartureTimeFrom = convertToISO(searchParams.estDepartureTimeFrom);
      }
      if (searchParams.estDepartureTimeTo) {
        params.estDepartureTimeTo = convertToISO(searchParams.estDepartureTimeTo);
      }

      const res = await api.get('/flights/search', { params });
      // The API returns { items: [...] }
      setFlights(res.data.items || []);
    } catch (err) {
      console.error(err);
      showToast('Error al buscar vuelos. Revisa tu conexión.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBookFlight = async (flight) => {
    if (!user) {
      showToast('Debes iniciar sesión para reservar un vuelo.', 'error');
      navigate('/login');
      return;
    }

    setBookingFlightId(flight.id);
    try {
      // 1. POST /flights/book to create the booking
      const bookRes = await api.post('/flights/book', { flightId: flight.id });
      const bookingId = bookRes.data.id;
      
      // Save booking ID to localStorage (Requirement 5: "Guardar IDs de reservas en localStorage")
      const localBookings = JSON.parse(localStorage.getItem('my_bookings') || '[]');
      if (!localBookings.includes(bookingId)) {
        localBookings.push(bookingId);
        localStorage.setItem('my_bookings', JSON.stringify(localBookings));
      }

      showToast(`¡Vuelo reservado! ID de Reserva: #${bookingId}`, 'success');

      // 2. Fetch full details (Nice to Have: GET /flights/book/{id})
      const detailRes = await api.get(`/flights/book/${bookingId}`);
      
      // Trigger modal display in App.jsx
      onBookingSuccess(detailRes.data);

      // Refresh list to update available seats
      fetchFlights();
    } catch (err) {
      console.error(err);
      const backendError = err.response?.data?.detail || err.response?.data?.message || 'Error al reservar el vuelo. Por favor intenta de nuevo.';
      showToast(backendError, 'error');
    } finally {
      setBookingFlightId(null);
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

  const getDuration = (departure, arrival) => {
    try {
      const diffMs = new Date(arrival) - new Date(departure);
      const diffHrs = Math.floor(diffMs / 3600000);
      const diffMins = Math.round((diffMs % 3600000) / 60000);
      return `${diffHrs}h ${diffMins}m`;
    } catch {
      return '';
    }
  };

  return (
    <div className="search-container fade-in">
      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
        <h1 style={{ fontSize: '40px', fontWeight: '800', marginBottom: '8px' }}>Encuentra tu Próximo Destino</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>
          Busca vuelos en tiempo real, compara horarios y realiza tus reservas al instante.
        </p>
      </div>

      {/* Search Bar Form */}
      <form onSubmit={fetchFlights} className="search-bar">
        <div className="search-bar-row">
          <div className="form-group">
            <label className="form-label" htmlFor="flightNumber">Número de Vuelo</label>
            <div className="input-wrapper">
              <Plane className="input-icon" />
              <input
                type="text"
                id="flightNumber"
                name="flightNumber"
                className="input-field"
                placeholder="Ej: LA123"
                value={searchParams.flightNumber}
                onChange={handleChange}
                style={{ paddingLeft: '40px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="airlineName">Aerolínea</label>
            <div className="input-wrapper">
              <Award className="input-icon" />
              <input
                type="text"
                id="airlineName"
                name="airlineName"
                className="input-field"
                placeholder="Ej: LATAM"
                value={searchParams.airlineName}
                onChange={handleChange}
                style={{ paddingLeft: '40px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="estDepartureTimeFrom">Salida Desde</label>
            <div className="input-wrapper">
              <Calendar className="input-icon" />
              <input
                type="datetime-local"
                id="estDepartureTimeFrom"
                name="estDepartureTimeFrom"
                className="input-field"
                value={searchParams.estDepartureTimeFrom}
                onChange={handleChange}
                style={{ paddingLeft: '40px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="estDepartureTimeTo">Salida Hasta</label>
            <div className="input-wrapper">
              <Calendar className="input-icon" />
              <input
                type="datetime-local"
                id="estDepartureTimeTo"
                name="estDepartureTimeTo"
                className="input-field"
                value={searchParams.estDepartureTimeTo}
                onChange={handleChange}
                style={{ paddingLeft: '40px' }}
              />
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary" style={{ height: '45px', width: '100%', marginTop: '8px' }} disabled={loading}>
          <Search size={18} />
          {loading ? 'Buscando...' : 'Buscar Vuelos'}
        </button>
      </form>

      {/* Flight Results Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <div className="user-avatar" style={{ width: '40px', height: '40px', margin: '0 auto 16px', animation: 'spin 1s linear infinite' }}></div>
          <p style={{ color: 'var(--text-secondary)' }}>Buscando las mejores ofertas...</p>
        </div>
      ) : flights.length > 0 ? (
        <div className="table-container fade-in">
          <table className="flights-table">
            <thead>
              <tr>
                <th>Vuelo</th>
                <th>Aerolínea</th>
                <th>Salida</th>
                <th>Duración</th>
                <th>Llegada</th>
                <th>Asientos</th>
                <th style={{ textAlign: 'right' }}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {flights.map((flight) => {
                const seats = flight.availableSeats;
                let seatsClass = 'high';
                if (seats === 0) seatsClass = 'none';
                else if (seats < 15) seatsClass = 'low';

                return (
                  <tr key={flight.id}>
                    <td>
                      <span className="flight-number-badge">{flight.flightNumber}</span>
                    </td>
                    <td>
                      <div className="airline-info">{flight.airlineName}</div>
                    </td>
                    <td>
                      <div className="date-time-info">
                        <span className="time-main">{formatTime(flight.estDepartureTime)}</span>
                        <span className="date-sub">{formatDate(flight.estDepartureTime)}</span>
                      </div>
                    </td>
                    <td>
                      <div className="date-time-info" style={{ alignItems: 'center', width: '120px' }}>
                        <span className="date-sub" style={{ fontSize: '11px' }}>{getDuration(flight.estDepartureTime, flight.estArrivalTime)}</span>
                        <div className="duration-connector"></div>
                        <span className="date-sub" style={{ fontSize: '10px' }}>Directo</span>
                      </div>
                    </td>
                    <td>
                      <div className="date-time-info">
                        <span className="time-main">{formatTime(flight.estArrivalTime)}</span>
                        <span className="date-sub">{formatDate(flight.estArrivalTime)}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`seats-badge ${seatsClass}`}>
                        {seats === 0 ? 'Agotado' : `${seats} disponibles`}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        className={`btn ${user ? 'btn-primary' : 'btn-outline'} btn-sm`}
                        disabled={seats === 0 || bookingFlightId === flight.id}
                        onClick={() => handleBookFlight(flight)}
                        style={{ padding: '8px 16px', fontSize: '13px' }}
                      >
                        {bookingFlightId === flight.id ? 'Reservando...' : user ? 'Reservar' : 'Entrar para Reservar'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state fade-in">
          <ShieldAlert className="empty-icon" />
          <h3 className="empty-title">No se encontraron vuelos</h3>
          <p className="empty-desc">
            No pudimos encontrar vuelos que coincidan con tu búsqueda. Intenta cambiar los filtros o el número de vuelo.
          </p>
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
