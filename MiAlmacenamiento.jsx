import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MaterialIcon from '../../components/Icons/MaterialIcon';
import { useAuth } from '../../context/AuthContext';

const MiAlmacenamiento = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [conexionActiva, setConexionActiva] = useState('ucadrive'); // 'ucadrive' | 'red' | 'google' | 'onedrive'
  const [carpetaVigilada, setCarpetaVigilada] = useState('/Mis_Proyectos/Microscopia/2024/');

  const conexiones = [
    {
      id: 'ucadrive',
      nombre: 'UCADrive',
      descripcion: '(Nextcloud)',
      recomendado: true,
      estado: 'Conectado',
      icono: 'cloud_done',
      color: 'text-accent-ia',
      bg: 'bg-accent-ia/10',
    },
    {
      id: 'red',
      nombre: 'Carpeta de red',
      descripcion: 'SMB / NFS',
      recomendado: false,
      estado: 'Sin conectar',
      icono: 'folder',
      color: 'text-on-surface-variant',
      bg: 'bg-surface-container-low',
    },
    {
      id: 'google',
      nombre: 'Google Drive',
      descripcion: '',
      recomendado: false,
      estado: 'Sin conectar',
      icono: 'add_to_drive',
      color: 'text-on-surface-variant',
      bg: 'bg-surface-container-low',
      externa: true,
    },
    {
      id: 'onedrive',
      nombre: 'OneDrive',
      descripcion: '',
      recomendado: false,
      estado: 'Sin conectar',
      icono: 'cloud_queue',
      color: 'text-on-surface-variant',
      bg: 'bg-surface-container-low',
      externa: true,
    },
  ];

  const handleConexionClick = (id) => {
    setConexionActiva(id);
  };

  const handleGuardarCambios = () => {
    alert('✅ Configuración guardada correctamente');
  };

  const handleProbarConexion = () => {
    alert('🔍 Probando conexión con UCADrive...');
  };

  const conexionActual = conexiones.find(c => c.id === conexionActiva);

  return (
    <div className="flex-1">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-display text-primary">Mi almacenamiento</h1>
        <p className="text-on-surface-variant mt-1 max-w-2xl">
          Configura la fuente de datos para que la plataforma ingiera automáticamente tus imágenes y metadatos desde el almacenamiento que prefieras.
        </p>
      </div>

      {/* Grid de conexiones */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {conexiones.map((conn) => {
          const isActive = conexionActiva === conn.id;
          return (
            <div
              key={conn.id}
              className={`rounded-xl p-5 flex flex-col shadow-sm cursor-pointer transition-all hover:scale-[1.02] border-2 ${
                isActive
                  ? 'border-accent-ia bg-accent-ia/5 shadow-md'
                  : 'border-outline-variant/30 bg-white hover:bg-surface-container-low'
              }`}
              onClick={() => handleConexionClick(conn.id)}
            >
              <div className="flex justify-between items-start mb-3">
                <div className={`p-2 rounded-lg ${isActive ? 'bg-white' : 'bg-surface-container-low'}`}>
                  <MaterialIcon icon={conn.icono} className={isActive ? 'text-primary' : 'text-on-surface-variant'} />
                </div>
                <span className={`px-2 py-0.5 rounded-full text-caption font-medium ${
                  isActive ? 'bg-success text-white' : 'bg-surface-container-highest text-on-surface-variant'
                }`}>
                  {isActive ? 'Conectado' : conn.estado}
                </span>
              </div>
              <h3 className="font-h3 text-h3 text-primary">{conn.nombre}</h3>
              {conn.descripcion && (
                <p className="text-small text-on-surface-variant mb-3">{conn.descripcion}</p>
              )}
              {conn.recomendado && (
                <div className="mt-auto">
                  <span className="text-caption text-accent-ia font-semibold uppercase tracking-wider">Recomendado</span>
                  <p className="text-small text-text-subtle">datos en la UCA</p>
                </div>
              )}
              {conn.externa && (
                <div className="mt-auto">
                  <span className="bg-warning/10 text-warning px-2 py-0.5 rounded text-caption flex items-center gap-1 w-fit">
                    <MaterialIcon icon="warning" className="text-sm" />
                    nube externa
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Panel de configuración activo */}
      <div className="bg-white rounded-xl shadow-sm border border-outline-variant/30 overflow-hidden">
        <div className="bg-primary/5 px-6 py-4 border-b border-outline-variant/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MaterialIcon icon="settings_input_component" className="text-primary" />
            <h2 className="font-h2 text-h2 text-primary">Configuración de {conexionActual?.nombre || 'UCADrive'}</h2>
          </div>
          <div className="flex items-center gap-2 text-success font-semibold text-small">
            <span className="w-2 h-2 bg-success rounded-full animate-pulse"></span>
            Conexión activa
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Carpeta a vigilar */}
          <div className="max-w-2xl">
            <label className="block font-h3 text-h3 text-on-surface mb-1" htmlFor="folder-path">
              Carpeta a vigilar
            </label>
            <p className="text-small text-on-surface-variant mb-3">
              Ruta absoluta dentro de tu UCADrive donde el microscopio deposita los resultados.
            </p>
            <div className="relative">
              <input
                id="folder-path"
                type="text"
                className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-2 text-body focus:ring-2 focus:ring-secondary focus:border-secondary transition-all"
                value={carpetaVigilada}
                onChange={(e) => setCarpetaVigilada(e.target.value)}
              />
              <button className="absolute right-2 top-1.5 text-secondary hover:bg-secondary-fixed p-1 rounded transition-colors">
                <MaterialIcon icon="folder_open" />
              </button>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={handleProbarConexion}
              className="px-6 py-2 border-2 border-secondary text-secondary font-semibold rounded-lg hover:bg-secondary/5 transition-all active:scale-95"
            >
              Probar conexión
            </button>
            <button
              onClick={handleGuardarCambios}
              className="px-6 py-2 bg-accent-ia text-white font-semibold rounded-lg shadow-md hover:opacity-90 transition-all active:scale-95 flex items-center gap-2"
            >
              <MaterialIcon icon="save" className="text-sm" />
              Guardar cambios
            </button>
          </div>
        </div>
      </div>

      {/* Integración en tiempo real */}
      <div className="mt-8 bg-white p-6 rounded-xl shadow-sm border border-outline-variant/30">
        <div className="flex flex-col md:flex-row gap-6 items-center">
          <div className="w-full md:w-1/3 aspect-video rounded-lg overflow-hidden relative bg-gradient-to-br from-primary/5 to-accent-ia/5 border border-outline-variant/30 flex items-center justify-center">
            <div className="text-center">
              <MaterialIcon icon="auto_awesome" className="text-5xl text-primary/20" />
              <p className="text-caption text-on-surface-variant/60 mt-2">Vista previa de integración</p>
            </div>
          </div>
          <div className="flex-1">
            <h3 className="font-h2 text-h2 text-primary mb-2">Integración en tiempo real</h3>
            <p className="text-body text-on-surface-variant mb-4">
              Una vez configurada la carpeta, nuestro motor de IA procesará cada nueva imagen capturada para extraer metadatos técnicos y clasificar los materiales automáticamente.
            </p>
            <ul className="space-y-2">
              <li className="flex items-center gap-2 text-small">
                <MaterialIcon icon="check_circle" className="text-accent-ia text-sm" />
                Sincronización automática cada 5 minutos
              </li>
              <li className="flex items-center gap-2 text-small">
                <MaterialIcon icon="check_circle" className="text-accent-ia text-sm" />
                Extracción de metadatos EXIF y metadatos de microscopio
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MiAlmacenamiento;