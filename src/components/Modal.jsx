import React from 'react';
import { X, Plane, Calendar, User, Ticket } from 'lucide-react';

export default function BookingModal({ bookingDetails, onClose }) {
  if (!bookingDetails) return null;

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleString('es-PE', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content fade-in">
        <div className="success-icon-wrap">
          <Ticket size={36} />
        </div>
        <h2 className="modal-title">¡Reserva Confirmada!</h2>
        <p className="modal-subtitle">Tu vuelo ha sido reservado de forma exitosa.</p>

        <div className="ticket-container">
          <div className="ticket-row">
            <span className="ticket-label">Reserva ID</span>
            <span className="ticket-value highlight">#{bookingDetails.id}</span>
          </div>
          <div className="ticket-row">
            <span className="ticket-label">Código de Vuelo</span>
            <span className="ticket-value">{bookingDetails.flightNumber}</span>
          </div>
          <div className="ticket-row">
            <span className="ticket-label">Aerolínea</span>
            <span className="ticket-value">{bookingDetails.flightNumber.substring(0, 2)} / {bookingDetails.flightNumber}</span>
          </div>
          <div className="ticket-row">
            <span className="ticket-label">Pasajero</span>
            <span className="ticket-value">{bookingDetails.customerFirstName} {bookingDetails.customerLastName}</span>
          </div>
          <div className="ticket-row">
            <span className="ticket-label">Salida Estimada</span>
            <span className="ticket-value">{formatDate(bookingDetails.estDepartureTime)}</span>
          </div>
          <div className="ticket-row">
            <span className="ticket-label">Llegada Estimada</span>
            <span className="ticket-value">{formatDate(bookingDetails.estArrivalTime)}</span>
          </div>
        </div>

        <button className="btn btn-primary w-full" onClick={onClose}>
          Cerrar y ver mis reservas
        </button>
      </div>
    </div>
  );
}
