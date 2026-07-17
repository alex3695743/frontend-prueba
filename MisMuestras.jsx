// src/pages/private/MisMuestras.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MaterialIcon from '../../components/Icons/MaterialIcon';
import { useAuth } from '../../context/AuthContext';

const MisMuestras = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [muestras, setMuestras] = useState([]);
  
  // ===== ESTADOS PARA FILTROS =====
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    tecnica: 'todas',
    fecha: 'recientes'
  });

  // ============================================================
  // CARGAR MUESTRAS DESDE LOCALSTORAGE
  // ============================================================
  useEffect(() => {
    const cargarMuestras = () => {
      const guardadas = localStorage.getItem('muestras');
      if (guardadas) {
        try {
          const parsed = JSON.parse(guardadas);
          if (user?.email) {
            const filtradas = parsed.filter(m => m.email === user.email);
            setMuestras(filtradas);
          } else {
            setMuestras(parsed);
          }
        } catch (error) {
          console.error('Error al cargar muestras:', error);
          setMuestras([]);
        }
      } else {
        setMuestras([]);
      }
    };

    cargarMuestras();
  }, [user?.email]);

  // ============================================================
  // FILTRAR Y ORDENAR MUESTRAS
  // ============================================================
  const filteredMuestras = muestras.filter(muestra => {
    // Búsqueda por texto
    const matchesSearch = 
      (muestra.nombre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (muestra.codigo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (muestra.investigador || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (muestra.tecnica || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filtro por técnica
    const matchesTecnica = filters.tecnica === 'todas' || muestra.tecnica === filters.tecnica;
    
    return matchesSearch && matchesTecnica;
  });

  // Ordenar
  const sortedMuestras = [...filteredMuestras].sort((a, b) => {
    if (filters.fecha === 'recientes') {
      return new Date(b.fecha) - new Date(a.fecha);
    } else {
      return new Date(a.fecha) - new Date(b.fecha);
    }
  });

  // ============================================================
  // ELIMINAR MUESTRA
  // ============================================================
  const eliminarMuestra = (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta muestra?')) {
      const guardadas = JSON.parse(localStorage.getItem('muestras') || '[]');
      const filtradas = guardadas.filter(m => m.id !== id);
      localStorage.setItem('muestras', JSON.stringify(filtradas));
      setMuestras(muestras.filter(m => m.id !== id));
    }
  };

  // ============================================================
  // FUNCIONES DE ESTILO
  // ============================================================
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
  // FUNCIÓN PARA OBTENER METADATOS DE LA MUESTRA (SEGURA)
  // ============================================================
  const getMetadatosParaMostrar = (muestra) => {
    const metadatos = muestra?.metadatosExtraidos || {};
    const items = [];
    const campos = [
      { key: 'HV', label: 'HV' },
      { key: 'Magnification', label: 'Aumento' },
      { key: 'Working distance', label: 'WD' },
      { key: 'SEM detector', label: 'Detector' },
      { key: 'Pixel size X', label: 'Pixel X' },
      { key: 'Dwell time', label: 'Dwell' },
    ];
    
    for (const campo of campos) {
      const value = metadatos[campo.key];
      if (value && value !== '' && value !== 'No disponible') {
        let displayValue = String(value);
        if (displayValue.includes(' (V)')) {
          displayValue = displayValue.replace(' (V)', '');
        }
        items.push({ label: campo.label, value: displayValue });
      }
    }
    return items;
  };

  return (
    <div className="flex-1">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-display text-primary">Mis Muestras</h1>
          <p className="text-on-surface-variant mt-1">
            Gestiona tus muestras y experimentos
          </p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
          <button 
            onClick={() => navigate('/nueva-sesion')}
            className="px-4 py-2 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <MaterialIcon icon="add" className="text-sm" />
            Nueva Sesión
          </button>
        </div>
      </div>

      {/* ===== BARRA DE BÚSQUEDA Y FILTROS ===== */}
      <div className="bg-white rounded-xl border border-outline-variant/30 p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Búsqueda */}
          <div className="flex-1 relative">
            <MaterialIcon icon="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input
              type="text"
              placeholder="Buscar por nombre, código, investigador o composición..."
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
              setFilters({ tecnica: 'todas', fecha: 'recientes' });
            }}
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      {/* ============================================================
          MENSAJE SI NO HAY MUESTRAS
          ============================================================ */}
      {sortedMuestras.length === 0 ? (
        <div className="bg-white rounded-xl border border-outline-variant/30 p-12 text-center">
          <MaterialIcon icon="folder_open" className="text-6xl text-on-surface-variant/20 mx-auto mb-4" />
          <h3 className="font-h3 text-h3 text-primary mb-2">
            {muestras.length === 0 ? 'No tienes muestras guardadas' : 'No se encontraron muestras con estos filtros'}
          </h3>
          <p className="text-on-surface-variant mb-4">
            {muestras.length === 0 
              ? 'Crea tu primera sesión experimental para empezar a guardar muestras.'
              : 'Prueba con otros filtros o términos de búsqueda.'}
          </p>
          {muestras.length === 0 && (
            <button 
              onClick={() => navigate('/nueva-sesion')}
              className="px-6 py-2.5 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity flex items-center gap-2 mx-auto"
            >
              <MaterialIcon icon="add" className="text-sm" />
              Nueva Sesión
            </button>
          )}
        </div>
      ) : (
        /* ============================================================
           GRID DE MUESTRAS
           ============================================================ */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedMuestras.map((muestra) => {
            if (!muestra) return null;
            
            const metadatosMostrar = getMetadatosParaMostrar(muestra);
            const metadatosExtraidos = muestra.metadatosExtraidos || {};
            const tieneMetadatos = Object.keys(metadatosExtraidos).length > 0;
            
            return (
              <div 
                key={muestra.id}
                className="bg-white rounded-xl border border-outline-variant/30 p-6 hover:shadow-md transition-all hover:border-accent-ia/50 cursor-pointer group"
                onClick={() => navigate(`/ficha-muestra/${muestra.id}`)}
              >
                {/* Título y estado */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-h3 text-h3 text-primary truncate">
                      {muestra.nombre || `Sesión ${muestra.fechaFormateada || ''}`}
                    </h3>
                    <p className="text-caption font-mono text-on-surface-variant">
                      {muestra.codigo || `SES-${muestra.id}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`px-2 py-1 rounded text-caption font-medium ${getTecnicaColor(muestra.tecnica)}`}>
                      {muestra.tecnica || 'Sin técnica'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        eliminarMuestra(muestra.id);
                      }}
                      className="p-1 rounded-full hover:bg-surface-container-low transition-colors text-on-surface-variant hover:text-error opacity-0 group-hover:opacity-100"
                      title="Eliminar muestra"
                    >
                      <MaterialIcon icon="delete" className="text-sm" />
                    </button>
                  </div>
                </div>

                {/* Metadatos en tarjeta */}
                {tieneMetadatos && metadatosMostrar.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {metadatosMostrar.slice(0, 6).map((item, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-accent-ia/5 rounded text-xs text-on-surface-variant border border-accent-ia/10">
                        {item.label}: {item.value}
                      </span>
                    ))}
                    {metadatosMostrar.length > 6 && (
                      <span className="px-2 py-0.5 bg-surface-container-low rounded text-xs text-on-surface-variant">
                        +{metadatosMostrar.length - 6} más
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="px-2 py-1 bg-surface-container-low rounded text-caption text-on-surface-variant">
                      Sin metadatos
                    </span>
                  </div>
                )}

                {/* Investigador y fecha */}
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

                {/* Archivos adjuntos */}
                {muestra.archivos && muestra.archivos.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-outline-variant/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MaterialIcon icon="attach_file" className="text-sm text-on-surface-variant" />
                      <span className="text-caption text-on-surface-variant">
                        {muestra.archivos.length} archivo(s)
                      </span>
                    </div>
                    {tieneMetadatos && (
                      <span className="text-xs text-accent-ia">
                        ✅ {Object.keys(metadatosExtraidos).length} metadatos
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MisMuestras;