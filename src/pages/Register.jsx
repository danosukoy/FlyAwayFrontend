import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, User, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import api from '../api';

export default function Register({ showToast }) {
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear validation error when user types
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = 'El correo electrónico es requerido';
    if (!formData.firstName.trim()) newErrors.firstName = 'El nombre es requerido';
    if (!formData.lastName.trim()) newErrors.lastName = 'El apellido es requerido';
    if (!formData.password) newErrors.password = 'La contraseña es requerida';

    // Basic capitalization validation
    if (formData.firstName && formData.firstName[0] !== formData.firstName[0].toUpperCase()) {
      newErrors.firstName = 'El nombre debe comenzar con mayúscula';
    }
    if (formData.lastName && formData.lastName[0] !== formData.lastName[0].toUpperCase()) {
      newErrors.lastName = 'El apellido debe comenzar con mayúscula';
    }
    if (formData.password && formData.password.length < 8) {
      newErrors.password = 'La contraseña debe tener al menos 8 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Send both email and username (set to email) to satisfy backend dto requirements
      const payload = {
        ...formData,
        username: formData.email,
      };
      await api.post('/users/register', payload);
      showToast('Registro exitoso. ¡Inicia sesión para continuar!', 'success');
      navigate('/login');
    } catch (err) {
      console.error(err);
      
      // Handle different types of backend error responses (objects vs raw strings)
      let backendError = 'Error al registrar usuario. Revisa los datos ingresados.';
      if (err.response) {
        if (typeof err.response.data === 'string') {
          backendError = err.response.data;
        } else if (err.response.data?.detail) {
          backendError = err.response.data.detail;
        } else if (err.response.data?.message) {
          backendError = err.response.data.message;
        }
      }
      
      showToast(backendError, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card auth-card fade-in">
      <h2 className="text-center mb-4" style={{ fontSize: '28px' }}>Crea tu Cuenta</h2>
      <p className="text-center mb-6" style={{ color: 'var(--text-secondary)', marginTop: '-12px' }}>
        Únete a Fly Away y empieza a reservar tus vuelos hoy mismo.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="email">Correo Electrónico</label>
          <div className="input-wrapper">
            <Mail className="input-icon" />
            <input
              type="email"
              id="email"
              name="email"
              className="input-field"
              placeholder="correo@ejemplo.com"
              value={formData.email}
              onChange={handleChange}
            />
          </div>
          {errors.email && (
            <div className="form-error">
              <AlertCircle size={14} /> {errors.email}
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="firstName">Nombre</label>
          <div className="input-wrapper">
            <User className="input-icon" />
            <input
              type="text"
              id="firstName"
              name="firstName"
              className="input-field"
              placeholder="Juan (Debe iniciar con Mayúscula)"
              value={formData.firstName}
              onChange={handleChange}
            />
          </div>
          {errors.firstName && (
            <div className="form-error">
              <AlertCircle size={14} /> {errors.firstName}
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="lastName">Apellido</label>
          <div className="input-wrapper">
            <User className="input-icon" />
            <input
              type="text"
              id="lastName"
              name="lastName"
              className="input-field"
              placeholder="Pérez (Debe iniciar con Mayúscula)"
              value={formData.lastName}
              onChange={handleChange}
            />
          </div>
          {errors.lastName && (
            <div className="form-error">
              <AlertCircle size={14} /> {errors.lastName}
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">Contraseña</label>
          <div className="input-wrapper">
            <Lock className="input-icon" />
            <input
              type="password"
              id="password"
              name="password"
              className="input-field"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
            />
          </div>
          {errors.password && (
            <div className="form-error">
              <AlertCircle size={14} /> {errors.password}
            </div>
          )}
        </div>

        <button type="submit" className="btn btn-primary w-full mt-4" disabled={loading}>
          {loading ? 'Registrando...' : 'Registrarse'}
          {!loading && <ArrowRight size={16} />}
        </button>
      </form>

      <p className="text-center mt-6" style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" style={{ color: 'var(--secondary)', textDecoration: 'none', fontWeight: '600' }}>
          Inicia Sesión
        </Link>
      </p>
    </div>
  );
}
