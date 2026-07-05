import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import api from '../api';

export default function Login({ onLoginSuccess, showToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    if (!email.trim()) newErrors.email = 'El correo electrónico es requerido';
    if (!password) newErrors.password = 'La contraseña es requerida';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      // 1. Authenticate and get token
      const authRes = await api.post('/auth/login', { email, password });
      const token = authRes.data.token;
      
      // Save token in localStorage
      localStorage.setItem('token', token);
      
      // 2. Fetch user profile
      const userRes = await api.get('/users/current');
      const userData = userRes.data;

      // Invoke callback in App.jsx to update root state
      onLoginSuccess(token, userData);

      showToast(`¡Bienvenido de vuelta, ${userData.firstName}!`, 'success');
      navigate('/');
    } catch (err) {
      console.error(err);
      const backendError = err.response?.data?.detail || err.response?.data?.message || 'Credenciales incorrectas. Verifica tu correo y contraseña.';
      showToast(backendError, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card auth-card fade-in">
      <h2 className="text-center mb-4" style={{ fontSize: '28px' }}>Iniciar Sesión</h2>
      <p className="text-center mb-6" style={{ color: 'var(--text-secondary)', marginTop: '-12px' }}>
        Accede para reservar vuelos y revisar tu itinerario.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="email">Correo Electrónico</label>
          <div className="input-wrapper">
            <Mail className="input-icon" />
            <input
              type="email"
              id="email"
              className="input-field"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors({ ...errors, email: null });
              }}
            />
          </div>
          {errors.email && (
            <div className="form-error">
              <AlertCircle size={14} /> {errors.email}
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
              className="input-field"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors({ ...errors, password: null });
              }}
            />
          </div>
          {errors.password && (
            <div className="form-error">
              <AlertCircle size={14} /> {errors.password}
            </div>
          )}
        </div>

        <button type="submit" className="btn btn-primary w-full mt-4" disabled={loading}>
          {loading ? 'Iniciando Sesión...' : 'Ingresar'}
          {!loading && <ArrowRight size={16} />}
        </button>
      </form>

      <p className="text-center mt-6" style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
        ¿No tienes cuenta?{' '}
        <Link to="/register" style={{ color: 'var(--secondary)', textDecoration: 'none', fontWeight: '600' }}>
          Regístrate gratis
        </Link>
      </p>
    </div>
  );
}
