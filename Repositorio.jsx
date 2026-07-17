import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MaterialIcon from '../../components/Icons/MaterialIcon';
import { useAuth } from '../../context/AuthContext';

const Repositorio = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    tecnica: 'todas',
    estado: 'todos',
    fecha: 'recientes'
  });
  const [muestras, setMuestras] = useState([]);

  // ============================================================
  // CARGAR TODAS LAS MUESTRAS DE TODOS LOS USUARIOS
  // ============================================================
  useEffect(() => {
    const cargarTodasLasMuestras = () => {
      const guardadas = localStorage.getItem('muestras');
      if (guardadas) {
        try {
          const parsed = JSON.parse(guardadas);
          setMuestras(parsed);
        } catch (error) {
          console.error('Error al cargar muestras:', error);
          setMuestras([]);
        }
      } else {
        setMuestras([]);
      }
    };

    cargarTodasLasMuestras();

    // Escuchar cambios en localStorage (cuando otro investigador crea una muestra)
    const handleStorageChange = (e) => {
      if (e.key === 'muestras') {
        cargarTodasLasMuestras();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // ============================================================
  // FUNCIÓN PARA OBTENER EL ESTADO DE LA MUESTRA
  // ============================================================
  const getEstadoMuestra = (muestra) => {
    // Si tiene estado definido, usarlo
    if (muestra.estado) return muestra.estado;
    // Por defecto, todas las muestras están activas
    return 'activo';
  };

  // ============================================================
  // FUNCIÓN PARA OBTENER LA COMPOSICIÓN
  // ============================================================
  const getComposicion = (muestra) => {
    // Buscar en metadatos
    if (muestra.metadatos?.composicion) return muestra.metadatos.composicion;
    if (muestra.metadatosExtraidos?.Composition) return muestra.metadatosExtraidos.Composition;
    // Si tiene etiquetas, mostrarlas como composición
    if (muestra.etiquetas && muestra.etiquetas.length > 0) {
      return muestra.etiquetas.slice(0, 3).join(', ');
    }
    return 'Composición no especificada';
  };

  // ============================================================
  // FUNCIÓN PARA OBTENER EL PROYECTO
  // ============================================================
  const getProyecto = (muestra) => {
    if (muestra.proyecto) return muestra.proyecto;
    if (muestra.codigo) return muestra.codigo;
    return `SES-${muestra.id}`;
  };

  // ============================================================
  // FILTRAR MUESTRAS
  // ============================================================
  const filteredMuestras = muestras.filter(muestra => {
    // Búsqueda por texto
    const searchableText = [
      muestra.nombre || '',
      muestra.codigo || '',
      muestra.investigador || '',
      muestra.email || '',
      muestra.tecnica || '',
      ...(muestra.etiquetas || [])
    ].join(' ').toLowerCase();
    
    const matchesSearch = searchTerm === '' || 
                          searchableText.includes(searchTerm.toLowerCase());
    
    // Filtro por técnica
    const matchesTecnica = filters.tecnica === 'todas' || 
                          muestra.tecnica === filters.tecnica;
    
    // Filtro por estado
    const estado = getEstadoMuestra(muestra);
    const matchesEstado = filters.estado === 'todos' || 
                         estado === filters.estado;
    
    return matchesSearch && matchesTecnica && matchesEstado;
  });

  // ============================================================
  // ORDENAR MUESTRAS
  // ============================================================
  const sortedMuestras = [...filteredMuestras].sort((a, b) => {
    const fechaA = a.fecha ? new Date(a.fecha) : new Date(0);
    const fechaB = b.fecha ? new Date(b.fecha) : new Date(0);
    
    if (filters.fecha === 'recientes') {
      return fechaB - fechaA;
    } else {
      return fechaA - fechaB;
    }
  });

  // ============================================================
  // FUNCIONES DE ESTILO
  // ============================================================
  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'activo':
        return 'bg-success/20 text-success';
      case 'archivado':
        return 'bg-gray-100 text-gray-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getTecnicaColor = (tecnica) => {
    const colors = {
      'TEM': 'bg-purple-100 text-purple-700',
      'SEM': 'bg-blue-100 text-blue-700',
      'AFM': 'bg-green-100 text-green-700',
      'XRD': 'bg-amber-100 text-amber-700',
    };
    return colors[tecnica] || 'bg-gray-100 text-gray-700';
  };

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="flex-1">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-display text-primary">Repositorio</h1>
          <p className="text-on-surface-variant mt-1">
            Busca y explora muestras almacenadas en el repositorio
          </p>
        </div>
        {/* ❌ Sin botón "Nueva Muestra" */}
      </div>

      {/* Barra de búsqueda y filtros */}
      <div className="bg-white rounded-xl border border-outline-variant/30 p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Búsqueda */}
          <div className="flex-1 relative">
            <MaterialIcon icon="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input
              type="text"
              placeholder="Buscar por nombre, código, investigador, técnica o etiqueta..."
              className="w-full pl-10 pr-4 py-2.5 border border-outline-variant rounded-lg text-body text-primary bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filtros */}
          <div className="flex flex-wrap gap-3">
            <select
              className="px-4 py-2.5 border border-outline-variant rounded-lg text-small text-on-surface bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
              value={filters.tecnica}
              onChange={(e) => setFilters({ ...filters, tecnica: e.target.value })}
            >
              <option value="todas">Todas las técnicas</option>
              <option value="TEM">TEM</option>
              <option value="SEM">SEM</option>
              <option value="AFM">AFM</option>
              <option value="XRD">XRD</option>
            </select>

            <select
              className="px-4 py-2.5 border border-outline-variant rounded-lg text-small text-on-surface bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
              value={filters.estado}
              onChange={(e) => setFilters({ ...filters, estado: e.target.value })}
            >
              <option value="todos">Todos los estados</option>
              <option value="activo">Activo</option>
              <option value="archivado">Archivado</option>
            </select>

            <select
              className="px-4 py-2.5 border border-outline-variant rounded-lg text-small text-on-surface bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
              value={filters.fecha}
              onChange={(e) => setFilters({ ...filters, fecha: e.target.value })}
            >
              <option value="recientes">Más recientes</option>
              <option value="antiguos">Más antiguos</option>
            </select>
          </div>
        </div>

        {/* Resultados de búsqueda */}
        <div className="mt-4 flex items-center justify-between text-caption text-on-surface-variant">
          <span>{sortedMuestras.length} muestras encontradas</span>
          <button 
            className="text-accent-ia hover:underline font-medium"
            onClick={() => {
              setSearchTerm('');
              setFilters({ tecnica: 'todas', estado: 'todos', fecha: 'recientes' });
            }}
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      {/* Grid de muestras */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedMuestras.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <MaterialIcon icon="search_off" className="text-4xl text-on-surface-variant/30 mx-auto mb-4" />
            <p className="text-on-surface-variant">
              {muestras.length === 0 
                ? 'No hay muestras en el repositorio'
                : 'No se encontraron muestras con estos filtros'
              }
            </p>
            <p className="text-caption text-on-surface-variant mt-1">
              {muestras.length === 0 
                ? 'Los investigadores crearán muestras desde "Nueva Sesión"'
                : 'Prueba con otros filtros o términos de búsqueda'
              }
            </p>
          </div>
        ) : (
          sortedMuestras.map((muestra) => {
            const estado = getEstadoMuestra(muestra);
            const composicion = getComposicion(muestra);
            const proyecto = getProyecto(muestra);
            const tecnica = muestra.tecnica || muestra.metadatos?.tecnica || 'Sin técnica';

            return (
              <div 
                key={muestra.id}
                className="bg-white rounded-xl border border-outline-variant/30 p-6 hover:shadow-md transition-all hover:border-accent-ia/50 cursor-pointer group"
                onClick={() => navigate(`/ficha-muestra/${muestra.id}`)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-h3 text-h3 text-primary truncate">
                      {muestra.nombre || `Sesión ${muestra.fechaFormateada || ''}`}
                    </h3>
                    <p className="text-caption font-mono text-on-surface-variant">
                      {muestra.codigo || `SES-${muestra.id}`}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded text-caption font-medium ${getEstadoColor(estado)}`}>
                    {estado}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  <span className={`px-2 py-1 rounded text-caption font-medium ${getTecnicaColor(tecnica)}`}>
                    {tecnica}
                  </span>
                  <span className="px-2 py-1 bg-surface-container-low rounded text-caption text-on-surface-variant">
                    {composicion}
                  </span>
                </div>

                <div className="flex items-center justify-between text-caption text-on-surface-variant">
                  <div className="flex items-center gap-2">
                    <MaterialIcon icon="person" className="text-sm" />
                    <span>{muestra.investigador || 'Investigador'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MaterialIcon icon="calendar_today" className="text-sm" />
                    <span>{muestra.fechaFormateada || 'Fecha no disponible'}</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-outline-variant/30 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-caption font-mono text-on-surface-variant">{proyecto}</span>
                    {muestra.email && (
                      <span className="text-xs text-on-surface-variant/60">
                        📧 {muestra.email}
                      </span>
                    )}
                  </div>
                  <MaterialIcon icon="chevron_right" className="text-on-surface-variant/40 group-hover:text-accent-ia transition-colors" />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Repositorio;