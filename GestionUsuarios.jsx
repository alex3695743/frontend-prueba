import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import MaterialIcon from '../../components/Icons/MaterialIcon';

const GestionUsuarios = () => {
  const { user, users, registerUser, deleteUser, toggleUserStatus, isGestor } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [newUser, setNewUser] = useState({
    nombre: '',
    email: '',
    password: '',
    rol: 'investigador',
  });

  // Si no es gestor, redirigir o mostrar mensaje
  if (!isGestor) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="text-center">
          <MaterialIcon icon="lock" className="text-6xl text-error/30 mx-auto mb-4" />
          <p className="text-on-surface-variant">No tienes permisos para ver esta página</p>
          <button 
            onClick={() => window.history.back()}
            className="mt-4 px-4 py-2 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90"
          >
            Volver
          </button>
        </div>
      </div>
    );
  }

  const getRolColor = (rol) => {
    switch (rol) {
      case 'gestor':
        return 'bg-purple-100 text-purple-700';
      case 'investigador':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'activo':
        return 'bg-success/20 text-success';
      case 'inactivo':
        return 'bg-gray-100 text-gray-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const handleAddUser = () => {
    if (!newUser.nombre || !newUser.email || !newUser.password) {
      alert('⚠️ Por favor, completa todos los campos');
      return;
    }

    const result = registerUser({
      nombre: newUser.nombre,
      email: newUser.email,
      password: newUser.password,
      role: newUser.rol,
    }, user);

    if (result.success) {
      setShowModal(false);
      setNewUser({ nombre: '', email: '', password: '', rol: 'investigador' });
      alert('✅ Usuario creado correctamente');
    } else {
      alert(result.message);
    }
  };

  const handleDeleteUser = (userId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
      const result = deleteUser(userId, user);
      if (result.success) {
        alert('✅ Usuario eliminado correctamente');
      } else {
        alert(result.message);
      }
    }
  };

  const handleToggleEstado = (userId) => {
    const result = toggleUserStatus(userId, user);
    if (!result.success) {
      alert(result.message);
    }
  };

  return (
    <div className="flex-1">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-display text-primary">Gestión de Usuarios</h1>
          <p className="text-on-surface-variant mt-1">
            Administra los usuarios registrados en la plataforma
          </p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
          <button 
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <MaterialIcon icon="add" className="text-sm" />
            Nuevo Usuario
          </button>
        </div>
      </div>

      {/* Tabla de usuarios */}
      <div className="bg-white rounded-xl border border-outline-variant/30 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low">
                <th className="text-left text-caption text-on-surface-variant font-medium py-3 px-4">Usuario</th>
                <th className="text-left text-caption text-on-surface-variant font-medium py-3 px-4">Email</th>
                <th className="text-left text-caption text-on-surface-variant font-medium py-3 px-4">Rol</th>
                <th className="text-left text-caption text-on-surface-variant font-medium py-3 px-4">Estado</th>
                <th className="text-left text-caption text-on-surface-variant font-medium py-3 px-4">Creado</th>
                <th className="text-right text-caption text-on-surface-variant font-medium py-3 px-4">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-outline-variant/50 hover:bg-surface-container-low transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-small">
                        {u.nombre.charAt(0)}
                      </div>
                      <span className="text-body text-on-surface font-medium">{u.nombre}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-body text-on-surface-variant">{u.email}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-caption font-medium ${getRolColor(u.role)}`}>
                      {u.role === 'gestor' ? '👑 Gestor' : '🔬 Investigador'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-caption font-medium ${getEstadoColor(u.estado || 'activo')}`}>
                      {u.estado || 'activo'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-caption text-on-surface-variant">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleToggleEstado(u.id)}
                        className={`p-1 rounded hover:bg-surface-container-low transition-colors ${
                          (u.estado || 'activo') === 'activo' ? 'text-error' : 'text-success'
                        }`}
                        disabled={u.id === user?.id}
                        title={u.id === user?.id ? 'No puedes desactivarte a ti mismo' : (u.estado === 'activo' ? 'Desactivar' : 'Activar')}
                      >
                        <MaterialIcon icon={(u.estado || 'activo') === 'activo' ? 'block' : 'check_circle'} className="text-sm" />
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(u.id)}
                        disabled={u.id === user?.id}
                        className={`p-1 rounded hover:bg-surface-container-low transition-colors ${
                          u.id === user?.id ? 'text-gray-300 cursor-not-allowed' : 'text-error hover:text-error/80'
                        }`}
                        title={u.id === user?.id ? 'No puedes eliminarte a ti mismo' : 'Eliminar usuario'}
                      >
                        <MaterialIcon icon="delete" className="text-sm" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Resumen */}
        <div className="px-4 py-3 border-t border-outline-variant flex items-center justify-between text-caption text-on-surface-variant">
          <span>Total: {users.length} usuarios</span>
          <div className="flex items-center gap-4">
            <span>👑 Gestores: {users.filter(u => u.role === 'gestor').length}</span>
            <span>🔬 Investigadores: {users.filter(u => u.role === 'investigador').length}</span>
          </div>
        </div>
      </div>

      {/* Modal para nuevo usuario */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-h3 text-h3 text-primary">Nuevo Usuario</h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-surface-container-low rounded-lg transition">
                <MaterialIcon icon="close" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-small font-medium text-on-surface-variant mb-1">Nombre completo</label>
                <input
                  type="text"
                  className="w-full border border-outline-variant rounded-lg px-4 py-2 text-body text-primary bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                  placeholder="Nombre del usuario"
                  value={newUser.nombre}
                  onChange={(e) => setNewUser({ ...newUser, nombre: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-small font-medium text-on-surface-variant mb-1">Email institucional</label>
                <input
                  type="email"
                  className="w-full border border-outline-variant rounded-lg px-4 py-2 text-body text-primary bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                  placeholder="usuario@uca.es"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-small font-medium text-on-surface-variant mb-1">Contraseña</label>
                <input
                  type="text"
                  className="w-full border border-outline-variant rounded-lg px-4 py-2 text-body text-primary bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                  placeholder="Contraseña temporal"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-small font-medium text-on-surface-variant mb-1">Rol</label>
                <select
                  className="w-full border border-outline-variant rounded-lg px-4 py-2 text-body text-primary bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                  value={newUser.rol}
                  onChange={(e) => setNewUser({ ...newUser, rol: e.target.value })}
                >
                  <option value="investigador">Investigador</option>
                  <option value="gestor">Gestor</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6 pt-4 border-t border-outline-variant">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2 border border-outline-variant rounded-lg text-small font-medium text-on-surface-variant hover:bg-surface-container-low transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddUser}
                className="flex-1 px-4 py-2 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity"
              >
                Crear Usuario
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionUsuarios; 