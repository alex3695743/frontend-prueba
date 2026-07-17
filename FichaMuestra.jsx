// src/pages/private/FichaMuestra.jsx - Versión con metadatos por imagen

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MaterialIcon from '../../components/Icons/MaterialIcon';
import { useAuth } from '../../context/AuthContext'; // 👈 NUEVO: Importar useAuth
import * as pako from 'pako';

const decompressFromBase64 = (base64) => {
  try {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return pako.inflate(bytes);
  } catch (error) {
    console.error('Error descomprimiendo:', error);
    return null;
  }
};

const FichaMuestra = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isGestor } = useAuth(); // 👈 NUEVO: Obtener isGestor
  const [muestra, setMuestra] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [audioURL, setAudioURL] = useState(null);

  const [editando, setEditando] = useState(false);
  const [datosEditables, setDatosEditables] = useState({
    nombre: '',
    notas: '',
    tecnica: '',
    voltaje: '',
    aumento: '',
    presion: '',
    detector: '',
    etiquetas: '',
  });

  // ============================================================
  // NAVEGACIÓN ENTRE MICROGRAFÍAS
  // ============================================================
  const [archivosMicrografia, setArchivosMicrografia] = useState([]);
  const [indiceMicrografia, setIndiceMicrografia] = useState(0);
  const [imagenActual, setImagenActual] = useState(null);

  // ============================================================
  // ESTADOS PARA GRABACIÓN DE NUEVO AUDIO
  // ============================================================
  const [showAudioModal, setShowAudioModal] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [newAudioBlob, setNewAudioBlob] = useState(null);
  const [newAudioURL, setNewAudioURL] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  // ============================================================
  // ESTADOS PARA AÑADIR NOTA
  // ============================================================
  const [showNotaModal, setShowNotaModal] = useState(false);
  const [nuevaNota, setNuevaNota] = useState('');

  // ============================================================
  // CARGAR MUESTRA
  // ============================================================
  useEffect(() => {
    const cargarMuestra = () => {
      try {
        const guardadas = localStorage.getItem('muestras');
        if (!guardadas) {
          // Redirigir según rol
          if (isGestor) {
            navigate('/repositorio');
          } else {
            navigate('/mis-muestras');
          }
          return;
        }
        const parsed = JSON.parse(guardadas);
        const encontrada = parsed.find(m => m.id === parseInt(id) || m.id === id);
        if (!encontrada) {
          alert('⚠️ Muestra no encontrada');
          if (isGestor) {
            navigate('/repositorio');
          } else {
            navigate('/mis-muestras');
          }
          return;
        }
        setMuestra(encontrada);

        if (encontrada.audio) {
          const audioGuardado = localStorage.getItem(`audio_${encontrada.id}`);
          if (audioGuardado) {
            try {
              const audioData = JSON.parse(audioGuardado);
              if (audioData?.data) {
                setAudioURL(audioData.data);
              }
            } catch (e) {
              console.warn('Error cargando audio:', e);
            }
          }
        }

        const micros = (encontrada.archivos || []).filter(f => f.categoria === 'micrografia');
        console.log('🖼️ Micrografías cargadas:', micros.length);
        micros.forEach((m, i) => console.log(`  📊 Imagen ${i}: ${m.nombre}`, m.metadata));
        setArchivosMicrografia(micros);
        if (micros.length > 0) {
          setIndiceMicrografia(0);
          setImagenActual(micros[0]);
        }
      } catch (error) {
        console.error('Error al cargar la muestra:', error);
        if (isGestor) {
          navigate('/repositorio');
        } else {
          navigate('/mis-muestras');
        }
      } finally {
        setCargando(false);
      }
    };
    cargarMuestra();
  }, [id, navigate, isGestor]);

  // ============================================================
  // NAVEGACIÓN ENTRE IMÁGENES
  // ============================================================
  const irAlAnterior = () => {
    if (indiceMicrografia > 0 && archivosMicrografia.length > 0) {
      const nuevoIndice = indiceMicrografia - 1;
      const imagen = archivosMicrografia[nuevoIndice];
      console.log('⬅️ Anterior:', imagen?.nombre);
      console.log('📊 Metadatos:', imagen?.metadata);
      setIndiceMicrografia(nuevoIndice);
      setImagenActual(imagen);
    }
  };

  const irAlSiguiente = () => {
    if (indiceMicrografia < archivosMicrografia.length - 1 && archivosMicrografia.length > 0) {
      const nuevoIndice = indiceMicrografia + 1;
      const imagen = archivosMicrografia[nuevoIndice];
      console.log('➡️ Siguiente:', imagen?.nombre);
      console.log('📊 Metadatos:', imagen?.metadata);
      setIndiceMicrografia(nuevoIndice);
      setImagenActual(imagen);
    }
  };

  const seleccionarImagen = (index) => {
    if (index >= 0 && index < archivosMicrografia.length) {
      const imagen = archivosMicrografia[index];
      console.log('🖱️ Seleccionada:', imagen?.nombre);
      console.log('📊 Metadatos:', imagen?.metadata);
      setIndiceMicrografia(index);
      setImagenActual(imagen);
    }
  };

  // ============================================================
  // FUNCIONES PARA GRABAR NUEVO AUDIO
  // ============================================================
  const formatRecordingTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setNewAudioBlob(audioBlob);
        setNewAudioURL(audioUrl);
        stream.getTracks().forEach(track => track.stop());
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setRecordingTime(0);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error al acceder al micrófono:', error);
      alert('❌ No se pudo acceder al micrófono. Verifica los permisos.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const guardarNuevoAudio = () => {
    if (!newAudioBlob) return;

    const sessionId = Date.now();
    const audioData = {
      id: sessionId,
      data: URL.createObjectURL(newAudioBlob),
      nombre: `nota_voz_${sessionId}.webm`,
    };

    localStorage.setItem(`audio_${sessionId}`, JSON.stringify({
      id: sessionId,
      data: audioData.data,
      nombre: audioData.nombre,
    }));

    const guardadas = JSON.parse(localStorage.getItem('muestras') || '[]');
    const index = guardadas.findIndex(m => m.id === muestra.id);
    if (index !== -1) {
      guardadas[index].audio = {
        nombre: audioData.nombre,
        tamaño: newAudioBlob.size,
        url: audioData.data,
      };
      if (!guardadas[index].audios) {
        guardadas[index].audios = [];
      }
      guardadas[index].audios.push({
        id: sessionId,
        nombre: audioData.nombre,
        fecha: new Date().toISOString(),
      });
      localStorage.setItem('muestras', JSON.stringify(guardadas));
      setMuestra(guardadas[index]);
      setAudioURL(audioData.data);
    }

    setShowAudioModal(false);
    setNewAudioBlob(null);
    setNewAudioURL(null);
    alert('✅ Nueva nota de voz añadida correctamente');
  };

  // ============================================================
  // FUNCIÓN PARA AÑADIR NOTA
  // ============================================================
  const guardarNuevaNota = () => {
    if (!nuevaNota.trim()) {
      alert('⚠️ Por favor, escribe una nota');
      return;
    }

    const guardadas = JSON.parse(localStorage.getItem('muestras') || '[]');
    const index = guardadas.findIndex(m => m.id === muestra.id);
    if (index !== -1) {
      const fechaActual = new Date().toLocaleString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      if (!guardadas[index].notasHistorial) {
        guardadas[index].notasHistorial = [];
      }

      guardadas[index].notasHistorial.push({
        fecha: fechaActual,
        texto: nuevaNota.trim(),
        id: Date.now(),
      });

      guardadas[index].notas = nuevaNota.trim();

      localStorage.setItem('muestras', JSON.stringify(guardadas));
      setMuestra(guardadas[index]);
      setNuevaNota('');
      setShowNotaModal(false);
      alert('✅ Nota añadida correctamente');
    }
  };

  // ============================================================
  // FUNCIONES DE EDICIÓN
  // ============================================================
  const activarEdicion = () => {
    const metadatos = muestra.metadatos || {};
    const metadatosExtraidos = muestra.metadatosExtraidos || {};

    setDatosEditables({
      nombre: muestra.nombre || '',
      notas: muestra.notas || '',
      tecnica: muestra.tecnica || metadatos.tecnica || '',
      voltaje: metadatos.voltaje || metadatosExtraidos.voltaje || '',
      aumento: metadatos.aumento || metadatosExtraidos.aumento || '',
      presion: metadatos.presion || metadatosExtraidos.presion || '',
      detector: metadatos.detector || metadatosExtraidos.detector || '',
      etiquetas: (muestra.etiquetas || []).join(', '),
    });
    setEditando(true);
  };

  const guardarCambios = () => {
    const guardadas = JSON.parse(localStorage.getItem('muestras') || '[]');
    const index = guardadas.findIndex(m => m.id === muestra.id);

    if (index !== -1) {
      guardadas[index] = {
        ...guardadas[index],
        nombre: datosEditables.nombre || guardadas[index].nombre,
        notas: datosEditables.notas || guardadas[index].notas,
        tecnica: datosEditables.tecnica || guardadas[index].tecnica,
        metadatos: {
          ...guardadas[index].metadatos,
          voltaje: datosEditables.voltaje || guardadas[index].metadatos?.voltaje || '',
          aumento: datosEditables.aumento || guardadas[index].metadatos?.aumento || '',
          presion: datosEditables.presion || guardadas[index].metadatos?.presion || '',
          detector: datosEditables.detector || guardadas[index].metadatos?.detector || '',
        },
        etiquetas: datosEditables.etiquetas ? datosEditables.etiquetas.split(',').map(e => e.trim()).filter(Boolean) : guardadas[index].etiquetas || [],
      };

      localStorage.setItem('muestras', JSON.stringify(guardadas));
      setMuestra(guardadas[index]);
      setEditando(false);
      alert('✅ Cambios guardados correctamente');
    }
  };

  const cancelarEdicion = () => {
    setEditando(false);
  };
  
  // ============================================================
  // FUNCIÓN: DESCARGAR ARCHIVO (MODIFICADA)
  // ============================================================
  const downloadFile = (archivo) => {
    // Caso 1: Archivo de micrografía con preview (imagen)
    if (archivo.preview) {
      const link = document.createElement('a');
      link.href = archivo.preview;
      link.download = archivo.nombre || 'archivo';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    // Caso 2: Archivo de bibliografía
    if (archivo.categoria === 'bibliografia') {
      const bibData = localStorage.getItem(`bib_${archivo.id}`);
      if (bibData) {
        try {
          const data = JSON.parse(bibData);
          if (data && data.contenido) {
            const link = document.createElement('a');
            link.href = data.contenido;
            link.download = archivo.nombre || data.nombre || 'bibliografia';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            return;
          }
        } catch (e) {
          console.error('Error descargando bibliografía:', e);
        }
      }
    }

    // Caso 3: Archivo de almacenamiento general
    if (archivo.categoria === 'almacenamiento') {
      const storageData = localStorage.getItem(`storage_${archivo.id}`);
      if (storageData) {
        try {
          const data = JSON.parse(storageData);
          if (data && data.contenido) {
            const link = document.createElement('a');
            link.href = data.contenido;
            link.download = archivo.nombre || data.nombre || 'archivo';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            return;
          }
        } catch (e) {
          console.error('Error descargando archivo de almacenamiento:', e);
        }
      }
    }

    alert('⚠️ No se puede descargar este archivo. El contenido no está disponible.');
  };

  // ============================================================
  // FORMATO DE FECHA
  // ============================================================
  const formatFecha = (fecha) => {
    if (!fecha) return 'Fecha no disponible';
    try {
      const date = new Date(fecha);
      return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return fecha;
    }
  };

  // ============================================================
  // ESTADO DE CARGA
  // ============================================================
  if (cargando) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-ia mx-auto mb-4"></div>
          <p className="text-on-surface-variant">Cargando muestra...</p>
        </div>
      </div>
    );
  }

  if (!muestra) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="text-center">
          <MaterialIcon icon="error" className="text-6xl text-error/30 mx-auto mb-4" />
          <p className="text-on-surface-variant">Muestra no encontrada</p>
          <button
            onClick={() => navigate(isGestor ? '/repositorio' : '/mis-muestras')}
            className="mt-4 px-4 py-2 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90"
          >
            Volver
          </button>
        </div>
      </div>
    );
  }

  // ============================================================
  // VARIABLES PARA MOSTRAR
  // ============================================================
  const metadatos = muestra.metadatos || {};
  const metadatosExtraidos = muestra.metadatosExtraidos || {};
  const archivos = muestra.archivos || [];
  const referencias = muestra.referencias || [];
  const notas = String(muestra.notas || '');
  const bibFiles = muestra.bibFiles || [];
  const notasHistorial = muestra.notasHistorial || [];

  const nombre = String(muestra.nombre || `Sesión ${formatFecha(muestra.fecha)}`);
  const codigo = String(muestra.codigo || `SES-${muestra.id}`);
  const estado = String(muestra.estado || 'activo');
  const tecnica = String(muestra.tecnica || metadatos.tecnica || 'No especificada');
  const investigador = String(muestra.investigador || 'Investigador');
  const fechaFormateada = String(muestra.fechaFormateada || formatFecha(muestra.fecha));
  const historial = muestra.historial || [];
  const etiquetas = muestra.etiquetas || [];
  const analisisIA = String(muestra.analisisIA || 'Análisis no disponible para esta muestra.');

  // ============================================================
  // METADATOS DE LA IMAGEN ACTUAL
  // ============================================================
  const metadatosImagenActual = imagenActual?.metadatos || imagenActual?.metadata || {};
  const metadatosFiltrados = Object.entries(metadatosImagenActual)
    .filter(([key, value]) => {
      if (!value) return false;
      if (typeof value === 'object') return false;
      if (typeof value === 'function') return false;
      if (key.startsWith('_')) return false;
      return true;
    })
    .map(([key, value]) => ({ key: String(key), value: String(value) }));

  console.log('📊 Metadatos de imagen actual:', metadatosFiltrados);

  // ============================================================
  // METADATOS DE LA SESIÓN PARA MOSTRAR
  // ============================================================
  const metadatosImportantes = {
    'HV': 'Voltaje de aceleración',
    'Magnification': 'Aumento',
    'Working distance': 'Distancia de trabajo',
    'SEM detector': 'Detector',
    'Pixel size X': 'Tamaño de píxel X',
    'Pixel size Y': 'Tamaño de píxel Y',
    'Dwell time': 'Tiempo de permanencia',
    'Stage X': 'Posición platina X',
    'Stage Y': 'Posición platina Y',
    'Stage Z': 'Posición platina Z',
    'Device': 'Dispositivo',
    'Device model': 'Modelo',
    'Software': 'Software',
    'Date': 'Fecha',
    'Time': 'Hora',
  };

  const metadatosParaMostrar = Object.keys(metadatosImportantes)
    .filter(key => metadatosExtraidos[key] && metadatosExtraidos[key] !== '')
    .map(key => ({
      label: metadatosImportantes[key],
      value: String(metadatosExtraidos[key])
    }));

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="flex-1">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div>
          {/* ===== BREADCRUMB CORREGIDO ===== */}
          <div className="flex items-center gap-2 text-small text-on-surface-variant mb-2">
            {isGestor ? (
              // Breadcrumb para GESTOR
              <>
                <span className="text-accent-ia cursor-pointer" onClick={() => navigate('/repositorio')}>Repositorio</span>
                <MaterialIcon icon="chevron_right" className="text-sm" />
                <span className="font-medium text-primary truncate">{nombre}</span>
              </>
            ) : (
              // Breadcrumb para INVESTIGADOR
              <>
                <span className="text-accent-ia cursor-pointer" onClick={() => navigate('/dashboard')}>Mi Dashboard</span>
                <MaterialIcon icon="chevron_right" className="text-sm" />
                <span className="text-accent-ia cursor-pointer" onClick={() => navigate('/mis-muestras')}>Mis muestras</span>
                <MaterialIcon icon="chevron_right" className="text-sm" />
                <span className="font-medium text-primary truncate">{nombre}</span>
              </>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            <h1 className="font-display text-display text-primary">{nombre}</h1>
            <span className={`px-3 py-1 rounded-full text-small font-medium flex items-center gap-1 ${estado === 'activo' ? 'bg-success/20 text-success' : 'bg-gray-100 text-gray-600'
              }`}>
              <span className={`w-2 h-2 rounded-full ${estado === 'activo' ? 'bg-success animate-pulse' : 'bg-gray-400'}`}></span>
              {String(estado).toUpperCase()}
            </span>
          </div>
          <p className="text-on-surface-variant mt-1">
            Código: <span className="font-mono font-medium text-primary">{codigo}</span>
            {muestra.email && (
              <span className="ml-4 text-caption">👤 {String(muestra.email)}</span>
            )}
          </p>
        </div>

        {/* ===== BOTONES - SOLO INVESTIGADOR PUEDE EDITAR ===== */}
        <div className="flex flex-wrap gap-3 mt-4 md:mt-0">
          {/* Botón "Editar muestra" - SOLO para investigadores */}
          {!isGestor && !editando && (
            <button
              onClick={activarEdicion}
              className="px-4 py-2 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              <MaterialIcon icon="edit" className="text-sm" />
              Editar muestra
            </button>
          )}
          
          {/* Botones Guardar/Cancelar - SOLO para investigadores en modo edición */}
          {!isGestor && editando && (
            <>
              <button
                onClick={guardarCambios}
                className="px-4 py-2 bg-success text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <MaterialIcon icon="save" className="text-sm" />
                Guardar
              </button>
              <button
                onClick={cancelarEdicion}
                className="px-4 py-2 border border-outline-variant rounded-lg text-small font-medium text-on-surface-variant hover:bg-surface-container-low transition-colors flex items-center gap-2"
              >
                <MaterialIcon icon="close" className="text-sm" />
                Cancelar
              </button>
            </>
          )}
          
          {/* Botones siempre visibles para ambos roles */}
          <button className="px-4 py-2 border border-outline-variant rounded-lg text-small font-medium text-on-surface-variant hover:bg-surface-container-low transition-colors flex items-center gap-2">
            <MaterialIcon icon="share" className="text-sm" />
            Compartir
          </button>
          <button className="px-4 py-2 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
            <MaterialIcon icon="download" className="text-sm" />
            Exportar Informe
          </button>
        </div>
      </div>

      {/* GRID PRINCIPAL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* COLUMNA PRINCIPAL - 2/3 */}
        <div className="lg:col-span-2 space-y-6">
          {/* NOTAS */}
          <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
                  <MaterialIcon icon="description" />
                </div>
                <h2 className="font-h3 text-h3 text-primary">Notas de la sesión</h2>
                {editando && !isGestor && <span className="text-xs text-accent-ia">✏️ Editando</span>}
              </div>
              {/* Botón "Añadir nota" - SOLO para investigadores */}
              {!isGestor && (
                <button
                  onClick={() => setShowNotaModal(true)}
                  className="px-3 py-1.5 bg-accent-ia text-white rounded-lg text-xs font-medium hover:opacity-90 transition-opacity flex items-center gap-1"
                >
                  <MaterialIcon icon="add" className="text-sm" />
                  Añadir nota
                </button>
              )}
            </div>

            {notasHistorial.length > 0 ? (
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {notasHistorial.map((nota, index) => (
                  <div key={nota.id || index} className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/30">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-on-surface-variant font-medium">
                        <MaterialIcon icon="schedule" className="text-sm inline mr-1" />
                        {String(nota.fecha || 'Fecha no disponible')}
                      </span>
                    </div>
                    <p className="text-body text-on-surface whitespace-pre-wrap">{String(nota.texto || '')}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-on-surface-variant text-sm italic">No hay notas disponibles para esta muestra.</p>
            )}

            {/* Textarea de edición - SOLO para investigadores */}
            {!isGestor && editando && (
              <textarea
                className="w-full mt-3 border border-outline-variant rounded-lg px-4 py-3 text-body text-primary bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition min-h-[120px]"
                value={datosEditables.notas}
                onChange={(e) => setDatosEditables({ ...datosEditables, notas: e.target.value })}
                placeholder="Escribe las notas de la sesión..."
              />
            )}
          </div>

          {/* NOTA DE VOZ */}
          <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
                  <MaterialIcon icon="mic" />
                </div>
                <h2 className="font-h3 text-h3 text-primary">Nota de Voz</h2>
              </div>
              {/* Botón "Agregar audio" - SOLO para investigadores */}
              {!isGestor && (
                <button
                  onClick={() => setShowAudioModal(true)}
                  className="px-3 py-1.5 bg-accent-ia text-white rounded-lg text-xs font-medium hover:opacity-90 transition-opacity flex items-center gap-1"
                >
                  <MaterialIcon icon="add" className="text-sm" />
                  Agregar audio
                </button>
              )}
            </div>

            {audioURL ? (
              <div className="bg-surface-container-low rounded-lg p-4 border border-outline-variant/30">
                <audio controls className="w-full">
                  <source src={audioURL} type="audio/webm" />
                  Tu navegador no soporta reproducción de audio.
                </audio>
                <p className="text-xs text-on-surface-variant mt-2">Grabación adjunta a esta sesión</p>
              </div>
            ) : (
              <p className="text-on-surface-variant text-sm italic">No hay grabación de audio para esta muestra.</p>
            )}
          </div>

          {/* MICROGRAFÍAS CON NAVEGACIÓN */}
          {archivosMicrografia.length > 0 ? (
            <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
                    <MaterialIcon icon="image" />
                  </div>
                  <h2 className="font-h3 text-h3 text-primary">Micrografías</h2>
                  <span className="text-xs text-on-surface-variant ml-2">{archivosMicrografia.length} archivo(s)</span>
                </div>
                {archivosMicrografia.length > 1 && (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={irAlAnterior}
                      disabled={indiceMicrografia === 0}
                      className={`p-2 rounded-lg transition ${indiceMicrografia === 0
                          ? 'text-gray-300 cursor-not-allowed'
                          : 'hover:bg-surface-container-low text-on-surface-variant'
                        }`}
                    >
                      <MaterialIcon icon="chevron_left" />
                    </button>
                    <span className="text-small font-medium text-on-surface-variant">
                      {indiceMicrografia + 1} / {archivosMicrografia.length}
                    </span>
                    <button
                      type="button"
                      onClick={irAlSiguiente}
                      disabled={indiceMicrografia === archivosMicrografia.length - 1}
                      className={`p-2 rounded-lg transition ${indiceMicrografia === archivosMicrografia.length - 1
                          ? 'text-gray-300 cursor-not-allowed'
                          : 'hover:bg-surface-container-low text-on-surface-variant'
                        }`}
                    >
                      <MaterialIcon icon="chevron_right" />
                    </button>
                    <span className="text-xs text-on-surface-variant ml-2 truncate max-w-[120px]">
                      {String(imagenActual?.nombre || 'Sin nombre')}
                    </span>
                  </div>
                )}
              </div>

              {/* Miniaturas clicables con Fallbacks de URL */}
              {archivosMicrografia.length > 1 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {archivosMicrografia.map((arch, idx) => {
                    const srcImagen = arch.preview || arch.url || arch.contenido || arch.base64 || arch.data || (arch.archivo && (arch.archivo.preview || arch.archivo.url));
                    return (
                      <div
                        key={arch.id || idx}
                        className={`w-12 h-12 rounded-lg overflow-hidden cursor-pointer border-2 transition ${idx === indiceMicrografia ? 'border-accent-ia' : 'border-transparent hover:border-accent-ia/50'
                          }`}
                        onClick={() => seleccionarImagen(idx)}
                      >
                        {srcImagen ? (
                          <img src={srcImagen} alt={String(arch.nombre)} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-100 text-xs text-on-surface-variant/40">
                            <MaterialIcon icon="image" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Imagen actual */}
              {imagenActual && (
                <div className="bg-surface-container-low rounded-lg p-4 border border-outline-variant/30">
                  <div className="flex items-start gap-4">
                    <div className="w-32 h-32 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 border border-outline-variant/30 flex items-center justify-center">
                      {(() => {
                        const srcPrincipal = imagenActual.preview || 
                                            imagenActual.url || 
                                            imagenActual.contenido || 
                                            imagenActual.base64 || 
                                            imagenActual.data || 
                                            (imagenActual.archivo && (imagenActual.archivo.preview || imagenActual.archivo.url));
                        
                        if (srcPrincipal) {
                          return (
                            <img 
                              src={srcPrincipal} 
                              alt={String(imagenActual.nombre)} 
                              className="w-full h-full object-cover" 
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                          );
                        }
                        return null;
                      })()}
                      <div className="w-full h-full flex flex-col items-center justify-center text-on-surface-variant/20 bg-gray-50 text-center p-2" style={{ display: (imagenActual.preview || imagenActual.url || imagenActual.contenido || imagenActual.base64 || imagenActual.data || (imagenActual.archivo && (imagenActual.archivo.preview || imagenActual.archivo.url))) ? 'none' : 'flex' }}>
                        <MaterialIcon icon="broken_image" className="text-3xl text-error/40 mb-1" />
                        <span className="text-[10px] text-on-surface-variant/60 font-medium">No disponible</span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-body font-medium text-primary truncate">{String(imagenActual.nombre)}</p>
                      <p className="text-caption text-on-surface-variant">{String(imagenActual.tamaño || '')}</p>
                      
                      {imagenActual.hdrFile && (
                        <span className="text-xs text-accent-ia bg-accent-ia/10 px-2 py-0.5 rounded inline-block mt-1">
                          📄 .hdr: {typeof imagenActual.hdrFile === 'object' ? String(imagenActual.hdrFile.nombre || 'Asociado') : String(imagenActual.hdrFile)}
                        </span>
                      )}
                      
                      <button
                        type="button"
                        onClick={() => downloadFile(imagenActual)}
                        className="mt-2 px-3 py-1 text-xs bg-accent-ia text-white rounded hover:opacity-90 transition flex items-center gap-1"
                      >
                        <MaterialIcon icon="download" className="text-sm" />
                        Descargar
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
                  <MaterialIcon icon="image" />
                </div>
                <h2 className="font-h3 text-h3 text-primary">Micrografías</h2>
                <span className="text-xs text-on-surface-variant ml-auto">0 archivos</span>
              </div>
              <p className="text-on-surface-variant text-sm italic">No hay micrografías asociadas a esta sesión.</p>
            </div>
          )}

          {/* BIBLIOGRAFÍA */}
          {bibFiles && bibFiles.length > 0 && (
            <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
                  <MaterialIcon icon="book" />
                </div>
                <h2 className="font-h3 text-h3 text-primary">Archivos de Bibliografía</h2>
                <span className="text-xs text-on-surface-variant ml-auto">{bibFiles.length} archivo(s)</span>
              </div>
              <div className="space-y-2">
                {bibFiles.map((file, index) => (
                  <div key={index} className="flex items-center gap-3 bg-surface-container-low rounded-lg px-4 py-2 border border-outline-variant/30 hover:border-accent-ia/30 transition">
                    <MaterialIcon icon="description" className="text-accent-ia" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-primary">{String(file.nombre)}</p>
                      <p className="text-xs text-on-surface-variant">{String(file.tamaño || '')} • {String(file.extension || '')}</p>
                    </div>
                    <button onClick={() => downloadFile({ ...file, categoria: 'bibliografia' })} className="p-1 rounded-full hover:bg-surface-container-high transition-colors text-on-surface-variant hover:text-accent-ia" title="Descargar archivo">
                      <MaterialIcon icon="download" className="text-sm" />
                    </button>
                    <span className="text-xs bg-accent-ia/10 px-2 py-0.5 rounded text-accent-ia">📚 Bibliografía</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ARCHIVOS DE ALMACENAMIENTO GENERAL */}
          {muestra.storageFiles && muestra.storageFiles.length > 0 && (
            <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
                  <MaterialIcon icon="folder" />
                </div>
                <h2 className="font-h3 text-h3 text-primary">Archivos Adjuntos</h2>
                <span className="text-xs text-on-surface-variant ml-auto">{muestra.storageFiles.length} archivo(s)</span>
              </div>
              <div className="space-y-2">
                {muestra.storageFiles.map((file, index) => (
                  <div key={index} className="flex items-center gap-3 bg-surface-container-low rounded-lg px-4 py-2 border border-outline-variant/30 hover:border-accent-ia/30 transition">
                    <MaterialIcon icon="description" className="text-accent-ia" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-primary">{file.nombre}</p>
                      <p className="text-xs text-on-surface-variant">{file.tamaño} • {file.extension}</p>
                    </div>
                    <button onClick={() => downloadFile({ ...file, categoria: 'almacenamiento' })} className="p-1 rounded-full hover:bg-surface-container-high transition-colors text-on-surface-variant hover:text-accent-ia" title="Descargar archivo">
                      <MaterialIcon icon="download" className="text-sm" />
                    </button>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">📂 Almacenamiento</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* HISTORIAL */}
          {historial.length > 0 && (
            <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
                    <MaterialIcon icon="history" />
                  </div>
                  <h2 className="font-h3 text-h3 text-primary">Historial de Sesiones</h2>
                </div>
                <button className="text-small text-accent-ia hover:underline font-medium">Ver todas</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-outline-variant">
                      <th className="text-left text-caption text-on-surface-variant font-medium py-2 px-3">Fecha</th>
                      <th className="text-left text-caption text-on-surface-variant font-medium py-2 px-3">Investigador</th>
                      <th className="text-left text-caption text-on-surface-variant font-medium py-2 px-3">Técnica</th>
                      <th className="text-left text-caption text-on-surface-variant font-medium py-2 px-3">Resultado Clave</th>
                      <th className="text-right text-caption text-on-surface-variant font-medium py-2 px-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {historial.map((item, index) => (
                      <tr key={index} className="border-b border-outline-variant/50 hover:bg-surface-container-low transition-colors">
                        <td className="py-3 px-3 text-body text-on-surface">{String(item.fecha || '')}</td>
                        <td className="py-3 px-3 text-body text-on-surface">{String(item.investigador || '')}</td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-1 bg-accent-ia/10 text-accent-ia rounded text-caption font-medium">{String(item.tecnica || '')}</span>
                        </td>
                        <td className="py-3 px-3 text-body text-on-surface">{String(item.resultado || '')}</td>
                        <td className="py-3 px-3 text-right">
                          <button className="p-1 rounded-full hover:bg-surface-container-low transition-colors">
                            <MaterialIcon icon="chevron_right" className="text-on-surface-variant" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* ============================================================
            SIDEBAR - 1/3 CON METADATOS DE LA IMAGEN SELECCIONADA
            ============================================================ */}
        <div className="space-y-6">
          {/* METADATOS TÉCNICOS */}
          <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
                <MaterialIcon icon="settings" />
              </div>
              <h2 className="font-h3 text-h3 text-primary">Metadatos Técnicos</h2>
              {editando && !isGestor && <span className="text-xs text-accent-ia ml-auto">✏️ Editando</span>}
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-caption text-on-surface-variant">TÉCNICA</p>
                {!isGestor && editando ? (
                  <select
                    className="w-full mt-1 border border-outline-variant rounded-lg px-3 py-1.5 text-body text-primary bg-white focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                    value={datosEditables.tecnica}
                    onChange={(e) => setDatosEditables({ ...datosEditables, tecnica: e.target.value })}
                  >
                    <option value="TEM">TEM</option>
                    <option value="SEM">SEM</option>
                    <option value="AFM">AFM</option>
                    <option value="XRD">XRD</option>
                  </select>
                ) : (
                  <p className="text-body font-medium text-primary">{String(metadatosImagenActual.Device || tecnica)}</p>
                )}
              </div>
              <div>
                <p className="text-caption text-on-surface-variant">VOLTAJE DE ACELERACIÓN</p>
                {!isGestor && editando ? (
                  <input
                    type="text"
                    className="w-full mt-1 border border-outline-variant rounded-lg px-3 py-1.5 text-body text-primary bg-white focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                    value={datosEditables.voltaje}
                    onChange={(e) => setDatosEditables({ ...datosEditables, voltaje: e.target.value })}
                    placeholder="Ej: 200 kV"
                  />
                ) : (
                  <p className="text-body font-medium text-primary">
                    {String(metadatosImagenActual.HV || metadatos.voltaje || metadatosExtraidos.voltaje || 'No disponible')}
                  </p>
                )}
              </div>
              <div>
                <p className="text-caption text-on-surface-variant">AUMENTO</p>
                {!isGestor && editando ? (
                  <input
                    type="text"
                    className="w-full mt-1 border border-outline-variant rounded-lg px-3 py-1.5 text-body text-primary bg-white focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                    value={datosEditables.aumento}
                    onChange={(e) => setDatosEditables({ ...datosEditables, aumento: e.target.value })}
                    placeholder="Ej: 500 kx"
                  />
                ) : (
                  <p className="text-body font-medium text-primary">
                    {String(metadatosImagenActual.Magnification || metadatos.aumento || metadatosExtraidos.aumento || 'No disponible')}
                  </p>
                )}
              </div>
              <div>
                <p className="text-caption text-on-surface-variant">PRESIÓN DE CÁMARA</p>
                {!isGestor && editando ? (
                  <input
                    type="text"
                    className="w-full mt-1 border border-outline-variant rounded-lg px-3 py-1.5 text-body text-primary bg-white focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                    value={datosEditables.presion}
                    onChange={(e) => setDatosEditables({ ...datosEditables, presion: e.target.value })}
                    placeholder="Ej: 1.2 x 10⁻⁷ Pa"
                  />
                ) : (
                  <p className="text-body font-medium text-primary">
                    {String(metadatosImagenActual['Vacuum pressure'] || metadatos.presion || metadatosExtraidos.presion || 'No disponible')}
                  </p>
                )}
              </div>
              <div>
                <p className="text-caption text-on-surface-variant">DETECTOR UTILIZADO</p>
                {!isGestor && editando ? (
                  <input
                    type="text"
                    className="w-full mt-1 border border-outline-variant rounded-lg px-3 py-1.5 text-body text-primary bg-white focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                    value={datosEditables.detector}
                    onChange={(e) => setDatosEditables({ ...datosEditables, detector: e.target.value })}
                    placeholder="Ej: Gatan OneView"
                  />
                ) : (
                  <p className="text-body font-medium text-primary">
                    {String(metadatosImagenActual['SEM detector'] || metadatos.detector || metadatosExtraidos.detector || 'No disponible')}
                  </p>
                )}
              </div>
              <div>
                <p className="text-caption text-on-surface-variant">FECHA DE SESIÓN</p>
                <p className="text-body font-medium text-primary">
                  {metadatosImagenActual.Date 
                    ? `${metadatosImagenActual.Date} ${metadatosImagenActual.Time || ''}` 
                    : String(fechaFormateada)}
                </p>
              </div>
            </div>
          </div>

          {/* METADATOS DE LA IMAGEN SELECCIONADA */}
          {metadatosFiltrados.length > 0 ? (
            <div className="bg-white rounded-xl border border-accent-ia/30 p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
                  <MaterialIcon icon="image" />
                </div>
                <h2 className="font-h3 text-h3 text-primary">Metadatos de la imagen</h2>
                <span className="text-xs text-accent-ia ml-auto bg-accent-ia/10 px-2 py-1 rounded">
                  {imagenActual?.nombre ? `📄 ${String(imagenActual.nombre)}` : 'Imagen actual'}
                </span>
              </div>
              <div className="space-y-2">
                {metadatosFiltrados.map(({ key, value }) => (
                  <div key={key} className="flex justify-between items-center border-b border-outline-variant/30 pb-2 last:border-0">
                    <span className="text-caption text-on-surface-variant font-medium">{String(key)}</span>
                    <span className="text-body text-primary font-medium">{String(value)}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-on-surface-variant mt-3">
                ✅ {metadatosFiltrados.length} metadatos de la imagen seleccionada.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
                  <MaterialIcon icon="image" />
                </div>
                <h2 className="font-h3 text-h3 text-primary">Metadatos de la imagen</h2>
                <span className="text-xs text-accent-ia ml-auto bg-accent-ia/10 px-2 py-1 rounded">
                  No disponibles
                </span>
              </div>
              <p className="text-on-surface-variant text-sm italic">Esta imagen no tiene metadatos asociados.</p>
            </div>
          )}

          {/* INFORMACIÓN RÁPIDA */}
          <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
            <div className="space-y-3">
              <div>
                <p className="text-caption text-on-surface-variant">NOMBRE DE LA MUESTRA</p>
                {!isGestor && editando ? (
                  <input
                    type="text"
                    className="w-full mt-1 border border-outline-variant rounded-lg px-3 py-1.5 text-body text-primary bg-white focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                    value={datosEditables.nombre}
                    onChange={(e) => setDatosEditables({ ...datosEditables, nombre: e.target.value })}
                    placeholder="Nombre de la muestra"
                  />
                ) : (
                  <p className="text-body font-medium text-primary">{String(nombre)}</p>
                )}
              </div>
              <div>
                <p className="text-caption text-on-surface-variant">ETIQUETAS</p>
                {!isGestor && editando ? (
                  <input
                    type="text"
                    className="w-full mt-1 border border-outline-variant rounded-lg px-3 py-1.5 text-body text-primary bg-white focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                    value={datosEditables.etiquetas}
                    onChange={(e) => setDatosEditables({ ...datosEditables, etiquetas: e.target.value })}
                    placeholder="Nanomateriales, Catálisis, Electrónica"
                  />
                ) : (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {etiquetas.length > 0 ? (
                      etiquetas.map((tag, index) => (
                        <span key={index} className="px-2 py-0.5 bg-surface-container-low border border-outline-variant/30 rounded-full text-xs text-on-surface-variant">
                          {String(tag)}
                        </span>
                      ))
                    ) : (
                      <span className="text-on-surface-variant text-sm">Sin etiquetas</span>
                    )}
                  </div>
                )}
              </div>
              <div>
                <p className="text-caption text-on-surface-variant">CÓDIGO</p>
                <p className="text-body font-mono font-medium text-primary">{String(codigo)}</p>
              </div>
              <div>
                <p className="text-caption text-on-surface-variant">INVESTIGADOR</p>
                <p className="text-body font-medium text-primary">{String(investigador)}</p>
              </div>
              {muestra.email && (
                <div>
                  <p className="text-caption text-on-surface-variant">EMAIL</p>
                  <p className="text-body font-medium text-primary text-sm">{String(muestra.email)}</p>
                </div>
              )}
            </div>
          </div>

          {/* REFERENCIAS */}
          {referencias.length > 0 && (
            <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
                  <MaterialIcon icon="book" />
                </div>
                <h2 className="font-h3 text-h3 text-primary">Referencias</h2>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {referencias.map((ref, index) => (
                  <div key={index} className="text-xs text-on-surface-variant border-b border-outline-variant/30 pb-2 last:border-0">
                    <p className="text-primary font-medium">{String(ref.titulo || 'Sin título')}</p>
                    <p className="text-on-surface-variant">{String(ref.autores?.join(', ') || 'Sin autores')}</p>
                    {ref.doi && <p className="text-accent-ia font-mono text-[10px]">DOI: {String(ref.doi)}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ANÁLISIS INTELIGENTE */}
          <div className="bg-gradient-to-r from-primary to-primary/90 text-white rounded-xl p-6 relative overflow-hidden">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-accent-ia/20 rounded-full blur-3xl"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 bg-accent-ia/30 rounded-lg">
                  <MaterialIcon icon="auto_awesome" className="text-accent-ia" />
                </div>
                <h3 className="font-h3 text-h3 text-white">Análisis Inteligente</h3>
              </div>
              <p className="text-on-primary-container/80 text-body leading-relaxed">{String(analisisIA)}</p>
              <button className="mt-4 px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors text-white font-medium border border-white/10 flex items-center gap-2">
                <MaterialIcon icon="chat" className="text-sm" />
                Consultar al asistente IA
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODALES - Solo para investigadores */}
      {!isGestor && showNotaModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full mx-4 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-h3 text-h3 text-primary">Añadir nota</h3>
              <button
                onClick={() => {
                  setShowNotaModal(false);
                  setNuevaNota('');
                }}
                className="p-1 hover:bg-surface-container-low rounded-lg transition"
              >
                <MaterialIcon icon="close" />
              </button>
            </div>
            <p className="text-sm text-on-surface-variant mb-3">
              Añade una nueva nota a esta sesión. La fecha se registrará automáticamente.
            </p>
            <textarea
              className="w-full border border-outline-variant rounded-lg px-4 py-3 text-body text-primary bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition min-h-[150px]"
              placeholder="Escribe tu nota aquí..."
              value={nuevaNota}
              onChange={(e) => setNuevaNota(e.target.value)}
            />
            <div className="flex gap-3 mt-4 pt-4 border-t border-outline-variant">
              <button
                onClick={() => {
                  setShowNotaModal(false);
                  setNuevaNota('');
                }}
                className="flex-1 px-4 py-2 border border-outline-variant rounded-lg text-small font-medium text-on-surface-variant hover:bg-surface-container-low transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={guardarNuevaNota}
                className="flex-1 px-4 py-2 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity"
              >
                Guardar nota
              </button>
            </div>
          </div>
        </div>
      )}

      {!isGestor && showAudioModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-h3 text-h3 text-primary">Nueva grabación de audio</h3>
              <button
                onClick={() => {
                  setShowAudioModal(false);
                  if (newAudioURL) URL.revokeObjectURL(newAudioURL);
                  setNewAudioBlob(null);
                  setNewAudioURL(null);
                  setIsRecording(false);
                  if (timerRef.current) {
                    clearInterval(timerRef.current);
                    timerRef.current = null;
                  }
                  setRecordingTime(0);
                }}
                className="p-1 hover:bg-surface-container-low rounded-lg transition"
              >
                <MaterialIcon icon="close" />
              </button>
            </div>
            <div className="flex flex-col items-center gap-4 py-4">
              {!isRecording && !newAudioURL && (
                <button
                  onClick={startRecording}
                  className="flex items-center gap-2 px-6 py-3 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity"
                >
                  <MaterialIcon icon="mic" className="text-lg" />
                  Iniciar grabación
                </button>
              )}
              {isRecording && (
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center gap-2 px-4 py-2 bg-error/10 border border-error/30 rounded-lg">
                    <span className="w-3 h-3 bg-error rounded-full animate-pulse"></span>
                    <span className="text-small font-medium text-error">
                      Grabando... {formatRecordingTime(recordingTime)}
                    </span>
                  </div>
                  <button
                    onClick={stopRecording}
                    className="flex items-center gap-2 px-4 py-2 bg-error text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity"
                  >
                    <MaterialIcon icon="stop" className="text-sm" />
                    Detener
                  </button>
                </div>
              )}
              {newAudioURL && !isRecording && (
                <div className="w-full">
                  <div className="flex items-center gap-3 bg-surface-container-low rounded-lg px-3 py-2 border border-outline-variant/30">
                    <MaterialIcon icon="play_circle" className="text-accent-ia text-2xl" />
                    <audio controls className="flex-1 min-w-[120px] h-8">
                      <source src={newAudioURL} type="audio/webm" />
                    </audio>
                  </div>
                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={guardarNuevoAudio}
                      className="flex-1 px-4 py-2 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity"
                    >
                      Guardar audio
                    </button>
                    <button
                      onClick={() => {
                        URL.revokeObjectURL(newAudioURL);
                        setNewAudioBlob(null);
                        setNewAudioURL(null);
                      }}
                      className="flex-1 px-4 py-2 border border-outline-variant rounded-lg text-small font-medium text-on-surface-variant hover:bg-surface-container-low transition-colors"
                    >
                      Descartar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FichaMuestra;