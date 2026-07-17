// src/components/Layout/Sidebar.jsx
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import MaterialIcon from '../Icons/MaterialIcon';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isGestor, logout } = useAuth();

  // Menú para GESTOR
  const menuItemsGestor = [
    { path: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { path: '/calendario', icon: 'calendar_today', label: 'Reservar' },
    { path: '/repositorio', icon: 'search', label: 'Repositorio' },
    { path: '/gestion-usuarios', icon: 'people', label: 'Gestión Usuarios' },
  ];

  // Menú para INVESTIGADOR
  const menuItemsInvestigador = [
    { path: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { path: '/calendario', icon: 'calendar_today', label: 'Reservar' },
    { path: '/nueva-sesion', icon: 'add_circle', label: 'Nueva Sesión' },
    { path: '/mi-almacenamiento', icon: 'cloud', label: 'Mi almacenamiento' },
    { path: '/mis-muestras', icon: 'folder', label: 'Mis Muestras' },
    { path: '/repositorio', icon: 'search', label: 'Buscar' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  }

  const menuItems = isGestor ? menuItemsGestor : menuItemsInvestigador;

  return (
    <aside className="w-64 bg-white border-r border-outline-variant flex flex-col h-screen">
      {/* Logo */}
      <div className="p-5 border-b border-outline-variant">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-accent-ia rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">I</span>
          </div>
          <div>
            <h1 className="font-bold text-primary text-sm">Zona Inteligente</h1>
            <p className="text-xs text-on-surface-variant">{user?.nombre || 'Usuario'}</p>
            <span className="text-xs text-accent-ia font-medium">
              {isGestor ? '👑 Gestor' : '🔬 Investigador'}
            </span>
          </div>
        </div>
      </div>

      {/* Menú */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                isActive
                  ? 'bg-accent-ia/10 text-accent-ia font-medium'
                  : 'text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              <MaterialIcon icon={item.icon} className={isActive ? 'text-accent-ia' : 'text-on-surface-variant'} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Usuario y logout */}
      <div className="border-t border-outline-variant p-4 space-y-2">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
            {user?.nombre?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-primary truncate">{user?.nombre}</p>
            <p className="text-xs text-on-surface-variant truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 transition w-full"
        >
          <MaterialIcon icon="logout" className="text-sm" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;