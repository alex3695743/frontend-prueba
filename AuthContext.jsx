import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

// ============================================================
// USUARIOS DE PRUEBA (se crean si no existen)
// ============================================================
const DEFAULT_USERS = [
  {
    id: 1,
    nombre: 'Dr. Manuel Sánchez',
    email: 'gestor@imeymat.es',
    password: 'gestor123',
    role: 'gestor',
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    nombre: 'Dra. Elena García',
    email: 'investigador@imeymat.es',
    password: 'investigador123',
    role: 'investigador',
    createdAt: new Date().toISOString(),
  },
];

// ============================================================
// INICIALIZAR USUARIOS EN LOCALSTORAGE
// ============================================================
const initUsers = () => {
  const stored = localStorage.getItem('users');
  if (!stored) {
    localStorage.setItem('users', JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  }
  try {
    const parsed = JSON.parse(stored);
    // Si no hay usuarios, agregar los default
    if (parsed.length === 0) {
      localStorage.setItem('users', JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    return parsed;
  } catch {
    localStorage.setItem('users', JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState(initUsers());

  // ============================================================
  // CARGAR SESIÓN GUARDADA
  // ============================================================
  useEffect(() => {
    const savedSession = localStorage.getItem('session');
    if (savedSession) {
      try {
        const session = JSON.parse(savedSession);
        const userData = users.find(u => u.id === session.userId);
        if (userData) {
          setUser(userData);
        } else {
          localStorage.removeItem('session');
        }
      } catch {
        localStorage.removeItem('session');
      }
    }
    setLoading(false);
  }, [users]);

  // ============================================================
  // FUNCIÓN: LOGIN
  // ============================================================
  const login = (email, password) => {
    // Buscar usuario por email
    const foundUser = users.find(u => u.email === email);
    
    if (!foundUser) {
      return { success: false, message: '❌ Usuario no encontrado' };
    }
    
    if (foundUser.password !== password) {
      return { success: false, message: '❌ Contraseña incorrecta' };
    }
    
    // Guardar sesión
    const sessionData = {
      userId: foundUser.id,
      email: foundUser.email,
      role: foundUser.role,
      loginTime: new Date().toISOString(),
    };
    
    localStorage.setItem('session', JSON.stringify(sessionData));
    setUser(foundUser);
    
    return { success: true, user: foundUser };
  };

  // ============================================================
  // FUNCIÓN: REGISTRO (solo gestor puede crear usuarios)
  // ============================================================
  const registerUser = (userData, currentUser) => {
    // Verificar que quien crea es gestor
    if (!currentUser || currentUser.role !== 'gestor') {
      return { success: false, message: '❌ Solo los gestores pueden crear usuarios' };
    }
    
    // Verificar que el email no existe
    if (users.find(u => u.email === userData.email)) {
      return { success: false, message: '❌ El email ya está registrado' };
    }
    
    const newUser = {
      id: Date.now(),
      nombre: userData.nombre,
      email: userData.email,
      password: userData.password,
      role: userData.role || 'investigador',
      createdAt: new Date().toISOString(),
    };
    
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    
    return { success: true, user: newUser };
  };

  // ============================================================
  // FUNCIÓN: LOGOUT
  // ============================================================
  const logout = () => {
    localStorage.removeItem('session');
    setUser(null);
  };

  // ============================================================
  // FUNCIÓN: OBTENER TODOS LOS USUARIOS (solo gestor)
  // ============================================================
  const getAllUsers = (currentUser) => {
    if (!currentUser || currentUser.role !== 'gestor') {
      return [];
    }
    return users;
  };

  // ============================================================
  // FUNCIÓN: ELIMINAR USUARIO (solo gestor)
  // ============================================================
  const deleteUser = (userId, currentUser) => {
    if (!currentUser || currentUser.role !== 'gestor') {
      return { success: false, message: '❌ No tienes permisos' };
    }
    
    // No permitir eliminar a sí mismo
    if (currentUser.id === userId) {
      return { success: false, message: '❌ No puedes eliminar tu propio usuario' };
    }
    
    const updatedUsers = users.filter(u => u.id !== userId);
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    
    return { success: true };
  };

  // ============================================================
  // FUNCIÓN: TOGGLE ESTADO DEL USUARIO (solo gestor)
  // ============================================================
  const toggleUserStatus = (userId, currentUser) => {
    if (!currentUser || currentUser.role !== 'gestor') {
      return { success: false, message: '❌ No tienes permisos' };
    }

    if (currentUser.id === userId) {
      return { success: false, message: '❌ No puedes desactivar tu propio usuario' };
    }

    const updatedUsers = users.map(u => {
      if (u.id === userId) {
        const currentStatus = u.estado || 'activo';
        return { ...u, estado: currentStatus === 'activo' ? 'inactivo' : 'activo' };
      }
      return u;
    });

    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));

    return { success: true };
  };

  const isGestor = user?.role === 'gestor';
  const isInvestigador = user?.role === 'investigador';

  return (
    <AuthContext.Provider value={{
      user,
      users,
      loading,
      login,
      logout,
      registerUser,
      deleteUser,
      toggleUserStatus,
      getAllUsers,
      isGestor,
      isInvestigador,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};