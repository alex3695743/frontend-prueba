// src/pages/auth/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import MaterialIcon from '../../components/Icons/MaterialIcon';

const Login = () => {
  const navigate = useNavigate();
  const { login, isGestor } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = login(email, password);
    setLoading(false);

    if (result.success) {
      // Redirigir según rol
      if (result.user.role === 'gestor') {
        navigate('/dashboard');
      } else {
        navigate('/calendario');
      }
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary to-primary/90 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-accent-ia rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-accent-ia/30">
            <span className="text-white font-bold text-2xl">I</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-primary">IMEYMAT · IA</h1>
          <p className="text-on-surface-variant text-sm mt-1">Accede a la Zona Inteligente</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-small font-medium text-on-surface-variant mb-2">
              Correo institucional
            </label>
            <div className="relative">
              <MaterialIcon icon="email" className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm" />
              <input
                type="email"
                className="w-full pl-10 pr-4 py-2.5 border border-outline-variant rounded-xl text-body text-primary bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                placeholder="usuario@uca.es"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-small font-medium text-on-surface-variant mb-2">
              Contraseña
            </label>
            <div className="relative">
              <MaterialIcon icon="lock" className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm" />
              <input
                type="password"
                className="w-full pl-10 pr-4 py-2.5 border border-outline-variant rounded-xl text-body text-primary bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error && (
            <div className="bg-error/10 text-error text-small p-3 rounded-xl border border-error/20 flex items-center gap-2">
              <MaterialIcon icon="error" className="text-sm" />
              {error}
            </div>
          )}

          <div className="flex items-center justify-between text-small">
            <label className="flex items-center gap-2 text-on-surface-variant">
              <input type="checkbox" className="accent-accent-ia" />
              Recordarme
            </label>
            <a href="#" className="text-accent-ia hover:underline font-medium">
              He olvidado mi contraseña
            </a>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 bg-accent-ia text-white rounded-xl text-small font-medium transition-colors ${
              loading ? 'opacity-70 cursor-not-allowed' : 'hover:opacity-90'
            } flex items-center justify-center gap-2`}
          >
            {loading ? (
              <>
                <span className="animate-spin">⟳</span>
                Iniciando sesión...
              </>
            ) : (
              <>
                <MaterialIcon icon="login" className="text-sm" />
                Acceder
              </>
            )}
          </button>

          <div className="text-center text-caption text-on-surface-variant">
            <span className="block">Usuarios de prueba:</span>
            <span className="text-xs">gestor@imeymat.es / gestor123</span>
            <span className="text-xs block">investigador@imeymat.es / investigador123</span>
          </div>
        </form>

        <div className="mt-6 pt-6 border-t border-outline-variant text-center">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-small text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center gap-2 mx-auto"
          >
            <MaterialIcon icon="arrow_back" className="text-sm" />
            Volver a la recepción
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;