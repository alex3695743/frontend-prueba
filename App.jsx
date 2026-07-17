import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/auth/Login';
import Landing from './pages/public/Landing';
import Dashboard from './pages/private/Dashboard';
import NuevaSesion from './pages/private/NuevaSesion';
import FichaMuestra from './pages/private/FichaMuestra';
import Calendario from './pages/private/Calendario';
import Repositorio from './pages/private/Repositorio';
import MisMuestras from './pages/private/MisMuestras';
import GestionUsuarios from './pages/private/GestionUsuarios';
import PrivateLayout from './components/Layout/PrivateLayout';
import MiAlmacenamiento from './pages/private/MiAlmacenamiento';
import { useAuth } from './context/AuthContext';

// Componente para proteger rutas según rol
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isGestor } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles === 'gestor' && !isGestor) {
    return <Navigate to="/calendario" />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Páginas públicas */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />

      {/* Páginas privadas */}
      <Route element={<PrivateLayout />}>
        {/* Solo Gestor */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute allowedRoles="gestor">
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/gestion-usuarios" 
          element={
            <ProtectedRoute allowedRoles="gestor">
              <GestionUsuarios />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/repositorio" 
          element={
            <ProtectedRoute allowedRoles="gestor">
              <Repositorio />
            </ProtectedRoute>
          } 
        />

        {/* Gestor e Investigador */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/calendario" element={<Calendario />} />
        <Route path="/nueva-sesion" element={<NuevaSesion />} />
        <Route path="/mis-muestras" element={<MisMuestras />} />
        <Route path="/repositorio" element={<Repositorio />} />
        <Route path="/ficha-muestra/:id" element={<FichaMuestra />} />
        <Route path="/mi-almacenamiento" element={<MiAlmacenamiento />} />
      </Route>

      {/* Redirección por defecto */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;