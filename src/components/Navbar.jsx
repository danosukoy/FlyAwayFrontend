import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Plane, LogOut, User as UserIcon, Search, Briefcase } from 'lucide-react';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <svg className="nav-logo-svg" viewBox="0 0 24 24">
          <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
        </svg>
        <span>Fly Away</span>
      </Link>

      <div className="nav-links">
        <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
          <Search size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
          Búsqueda
        </NavLink>
        {user && (
          <NavLink to="/bookings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Briefcase size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
            Mis Reservas
          </NavLink>
        )}
      </div>

      <div className="nav-user">
        {user ? (
          <>
            <div className="user-tag">
              <span className="user-avatar"></span>
              <span>{user.firstName} {user.lastName}</span>
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => onLogout(navigate)}>
              <LogOut size={16} />
              Salir
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline">
              Iniciar Sesión
            </Link>
            <Link to="/register" className="btn btn-primary">
              Registrarse
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
