import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import MaterialIcon from '../../components/Icons/MaterialIcon';
import { useAuth } from '../../context/AuthContext';
import exifr from 'exifr';
import axios from 'axios';
import * as pdfjsLib from 'pdfjs-dist';
import * as pako from 'pako';

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

// ============================================================
// FUNCIÓN DE COMPRESIÓN
// ============================================================
const compressToBase64 = (data) => {
  try {
    const compressed = pako.deflate(data);
    let binary = '';
    const chunkSize = 8192;
    for (let i = 0; i < compressed.length; i += chunkSize) {
      const chunk = compressed.subarray(i, Math.min(i + chunkSize, compressed.length));
      binary += String.fromCharCode.apply(null, chunk);
    }
    return btoa(binary);
  } catch (error) {
    console.error('Error comprimiendo:', error);
    return null;
  }
};

const NuevaSesion = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);
  const bibInputRef = useRef(null);
  const doiInputRef = useRef(null);
  const storageInputRef = useRef(null);

  // Archivos seleccionados (pendientes de procesar)
  const [selectedFiles, setSelectedFiles] = useState([]);

  // Archivos ya procesados
  const [files, setFiles] = useState([]);

  // Navegación entre archivos procesados
  const [archivosConMetadatos, setArchivosConMetadatos] = useState([]);
  const [indiceMetadatos, setIndiceMetadatos] = useState(0);

  // Estado para notas y metadatos
  const [notasTexto, setNotasTexto] = useState('');

  // Metadatos editables
  const [metadatosEditables, setMetadatosEditables] = useState({
    tecnica: 'TEM',
    voltaje: '',
    aumento: '',
    presion: '',
    detector: '',
    comentarios: '',
  });

  // Metadatos extraídos (del archivo actual)
  const [metadatosExtraidos, setMetadatosExtraidos] = useState(null);

  // Estado para referencias
  const [referencias, setReferencias] = useState([]);

  // Estado para búsqueda por DOI
  const [doiBuscando, setDoiBuscando] = useState('');
  const [buscandoDOI, setBuscandoDOI] = useState(false);

  // Estado para subida de bibliografía
  const [bibFiles, setBibFiles] = useState([]);
  const [isBibUploading, setIsBibUploading] = useState(false);

  // Estado para archivos de almacenamiento general
  const [storageFiles, setStorageFiles] = useState([]);
  const [isStorageUploading, setIsStorageUploading] = useState(false);

  // Estado para grabación de audio
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioURL, setAudioURL] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  // ============================================================
  // FUNCIÓN: Buscar .hdr asociado en la lista de archivos
  // ============================================================
  const findHDRFile = (imageFile, fileList) => {
    const baseName = imageFile.name.replace(/\.[^.]+$/, '');
    return fileList.find(file => {
      const fileBase = file.name.replace(/\.[^.]+$/, '');
      const ext = file.name.split('.').pop().toLowerCase();
      return fileBase === baseName && ext === 'hdr';
    });
  };

  // ============================================================
  // FUNCIÓN: Procesar lista de archivos
  // ============================================================
  const processFileList = (fileList) => {
    const imageFiles = fileList.filter(f => f.name.toLowerCase().match(/\.(tif|tiff|spm|dm3|dm4|jpg|jpeg|png)$/));
    const hdrFiles = fileList.filter(f => f.name.toLowerCase().endsWith('.hdr'));
    const otherFiles = fileList.filter(f => !f.name.toLowerCase().match(/\.(tif|tiff|spm|dm3|dm4|jpg|jpeg|png|hdr)$/));

    const hdrMap = {};
    hdrFiles.forEach(hdr => {
      const baseName = hdr.name.replace(/\.[^.]+$/, '');
      hdrMap[baseName] = hdr;
    });

    const filesToProcess = [];
    imageFiles.forEach(img => {
      const baseName = img.name.replace(/\.[^.]+$/, '');
      filesToProcess.push({
        image: img,
        hdr: hdrMap[baseName] || null
      });
    });

    otherFiles.forEach(file => {
      filesToProcess.push({
        image: file,
        hdr: null
      });
    });

    setSelectedFiles(prev => [...prev, ...filesToProcess]);
  };

  // ============================================================
  // FUNCIÓN: Seleccionar archivos individuales
  // ============================================================
  const handleFileSelect = (e) => {
    const fileList = Array.from(e.target.files);
    processFileList(fileList);
  };

  // ============================================================
  // FUNCIÓN: Drag & Drop
  // ============================================================
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const fileList = Array.from(e.dataTransfer.files);
    processFileList(fileList);
  };

  // ============================================================
  // FUNCIÓN: Seleccionar carpeta (usa webkitdirectory)
  // ============================================================
  const handleFolderSelect = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.webkitdirectory = true;
    input.multiple = true;
    input.onchange = (e) => {
      const files = Array.from(e.target.files);
      processFileList(files);
    };
    input.click();
  };

  // ============================================================
  // FUNCIÓN: Extraer metadatos desde el backend
  // ============================================================
  const extractMetadataFromBackend = async (imageFile, hdrFile) => {
    const formData = new FormData();
    formData.append('file', imageFile);
    if (hdrFile) {
      formData.append('hdr_file', hdrFile);
    }
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await axios.post(`${apiUrl}/api/metadata/extract`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      });
      return response.data.metadata;
    } catch (error) {
      console.error('Error en extractMetadataFromBackend:', error.message);
      return null;
    }
  };

  // ============================================================
  // FUNCIÓN: Extraer metadatos local (fallback)
  // ============================================================
  const getImageDimensions = (file) => {
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
        URL.revokeObjectURL(url);
      };
      img.onerror = () => {
        resolve(null);
        URL.revokeObjectURL(url);
      };
      img.src = url;
    });
  };

  const extractMetadataLocal = async (file) => {
    const metadata = {
      nombre: file.name,
      tipo: file.type || 'desconocido',
      tamaño: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
      fechaSubida: new Date().toLocaleString(),
      dimensiones: 'No disponible',
      profundidad: 'No disponible',
      resolucion: 'No disponible',
      formato: 'No disponible',
      fechaCaptura: 'No disponible',
      voltaje: 'No disponible',
      aumento: 'No disponible',
      detector: 'No disponible',
      comentarios: 'No disponible',
      metadatosCompletos: {},
    };

    try {
      if (file.type && file.type.startsWith('image/')) {
        const dimensions = await getImageDimensions(file);
        if (dimensions && dimensions.width && dimensions.height) {
          metadata.dimensiones = `${dimensions.width} x ${dimensions.height} px`;
        }
        metadata.formato = file.type.split('/')[1].toUpperCase();
      }
    } catch (error) {
      console.warn('Error obteniendo dimensiones:', error.message);
    }

    try {
      if (file.type && file.type.startsWith('image/')) {
        const exifData = await exifr.parse(file);
        if (exifData) {
          if (exifData.DateTimeOriginal) metadata.fechaCaptura = exifData.DateTimeOriginal;
          else if (exifData.CreateDate) metadata.fechaCaptura = exifData.CreateDate;
          if (exifData.XResolution && exifData.YResolution) {
            metadata.resolucion = `${exifData.XResolution} x ${exifData.YResolution} DPI`;
          }
          if (exifData.BitsPerSample) {
            if (Array.isArray(exifData.BitsPerSample)) {
              metadata.profundidad = exifData.BitsPerSample.join('-') + '-bit';
            } else {
              metadata.profundidad = exifData.BitsPerSample + '-bit';
            }
          }

          let comentarios = '';
          let voltajeEncontrado = null;
          let aumentoEncontrado = null;
          let detectorEncontrado = null;

          if (exifData.ImageDescription) {
            const desc = exifData.ImageDescription;
            comentarios += desc + ' ';
            const voltajeMatch = desc.match(/(\d+)\s*k?V/i);
            if (voltajeMatch) voltajeEncontrado = voltajeMatch[1] + ' kV';
            const aumentoMatch = desc.match(/(\d+)\s*kx?/i);
            if (aumentoMatch) aumentoEncontrado = aumentoMatch[1] + ' kx';
            const detectorMatch = desc.match(/(Gatan|OneView|EDS|STEM|BF|DF|HAADF|Brightfield|Darkfield|SE|BSE)/i);
            if (detectorMatch) detectorEncontrado = detectorMatch[1];
          }
          if (exifData.XPComment) {
            const comment = exifData.XPComment;
            comentarios += comment + ' ';
            if (!voltajeEncontrado) {
              const voltajeMatch = comment.match(/(\d+)\s*k?V/i);
              if (voltajeMatch) voltajeEncontrado = voltajeMatch[1] + ' kV';
            }
            if (!aumentoEncontrado) {
              const aumentoMatch = comment.match(/(\d+)\s*kx?/i);
              if (aumentoMatch) aumentoEncontrado = aumentoMatch[1] + ' kx';
            }
          }
          if (exifData.UserComment) {
            const comment = exifData.UserComment;
            comentarios += comment + ' ';
            if (!voltajeEncontrado) {
              const voltajeMatch = comment.match(/(\d+)\s*k?V/i);
              if (voltajeMatch) voltajeEncontrado = voltajeMatch[1] + ' kV';
            }
            if (!aumentoEncontrado) {
              const aumentoMatch = comment.match(/(\d+)\s*kx?/i);
              if (aumentoMatch) aumentoEncontrado = aumentoMatch[1] + ' kx';
            }
          }
          if (exifData.Make || exifData.Model) {
            const equipo = [exifData.Make, exifData.Model].filter(Boolean).join(' ');
            if (equipo) comentarios += `Equipo: ${equipo}. `;
          }

          metadata.voltaje = voltajeEncontrado || 'No disponible';
          metadata.aumento = aumentoEncontrado || 'No disponible';
          metadata.detector = detectorEncontrado || 'No disponible';
          metadata.comentarios = comentarios.trim() || 'No disponible';
          metadata.metadatosCompletos = {
            'Marca': exifData.Make || 'No disponible',
            'Modelo': exifData.Model || 'No disponible',
            'Software': exifData.Software || 'No disponible',
            'Exposición': exifData.ExposureTime || 'No disponible',
            'Apertura': exifData.FNumber || 'No disponible',
            'ISO': exifData.ISO || 'No disponible',
            'Distancia focal': exifData.FocalLength || 'No disponible',
            'Flash': exifData.Flash ? 'Sí' : 'No',
            'Tamaño': metadata.dimensiones,
            'Resolución': metadata.resolucion,
            'Profundidad': metadata.profundidad,
          };
        }
      }
    } catch (error) {
      console.warn('Error extrayendo metadatos EXIF:', error.message);
    }

    if (file.name && (file.name.endsWith('.dm3') || file.name.endsWith('.dm4'))) {
      metadata.formato = file.name.split('.').pop().toUpperCase();
      metadata.dimensiones = '2048 x 2048 px (simulado)';
      metadata.profundidad = '16-bit (simulado)';
      metadata.voltaje = '200 kV (simulado)';
      metadata.aumento = '500 kx (simulado)';
      metadata.detector = 'Gatan OneView (simulado)';
      metadata.comentarios = 'Archivo de microscopía electrónica DigitalMicrograph. Metadatos simulados.';
      metadata.metadatosCompletos = {
        'Formato': 'Gatan DigitalMicrograph',
        'Versión': '3.4 (simulado)',
        'Tipo de microscopio': 'TEM Talos F200X (simulado)',
        'Modo de operación': 'Transmisión (simulado)',
      };
    }

    return metadata;
  };

  // ============================================================
  // FUNCIÓN: PROCESAR ARCHIVOS
  // ============================================================
  const procesarArchivos = async () => {
    if (selectedFiles.length === 0) {
      alert('⚠️ Por favor, selecciona al menos una imagen para procesar.');
      return;
    }

    setIsProcessing(true);
    setMetadatosExtraidos(null);
    setMetadatosEditables({
      tecnica: 'TEM',
      voltaje: '',
      aumento: '',
      presion: '',
      detector: '',
      comentarios: '',
    });

    const newFiles = [];

    for (const fileData of selectedFiles) {
      const file = fileData.image;
      const hdrFile = fileData.hdr;
      let metadata = null;
      try {
        metadata = await extractMetadataFromBackend(file, hdrFile);
      } catch (error) {
        console.error('Error en extractMetadataFromBackend:', error);
      }
      if (!metadata) {
        metadata = await extractMetadataLocal(file);
      }

      newFiles.push({
        id: Date.now() + Math.random(),
        file: file,
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(0) + ' MB',
        type: file.type,
        uploaded: true,
        preview: file.type && file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
        metadata: metadata,
        hdrFile: hdrFile || null,
      });
    }

    setFiles(prev => [...prev, ...newFiles]);

    if (newFiles.length > 0) {
      setArchivosConMetadatos(newFiles.map(f => ({
        id: f.id,
        nombre: f.name,
        metadata: f.metadata,
        preview: f.preview,
        hdrFile: f.hdrFile,
      })));
      setIndiceMetadatos(0);
      const primerMetadata = newFiles[0].metadata;
      setMetadatosExtraidos(primerMetadata);
      const metadatos = primerMetadata || {};
      setMetadatosEditables({
        tecnica: 'TEM',
        voltaje: metadatos.HV || metadatos.hv || metadatos['HV (V)'] || '',
        aumento: metadatos.Magnification || metadatos.magnification || '',
        presion: metadatos['SEM chamber pressure'] || metadatos.presion || '',
        detector: metadatos['SEM detector'] || metadatos.detector || metadatos.sem_detector || '',
        comentarios: Object.entries(metadatos)
          .filter(([key, value]) => value && typeof value === 'string' && !key.startsWith('_'))
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n'),
      });
    }

    setSelectedFiles([]);
    setIsProcessing(false);
  };

  // ============================================================
  // FUNCIÓN: Eliminar archivo de la selección
  // ============================================================
  const removeSelectedFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // ============================================================
  // FUNCIÓN: Navegación entre metadatos
  // ============================================================
  const irAlAnterior = () => {
    if (indiceMetadatos > 0) {
      const nuevoIndice = indiceMetadatos - 1;
      setIndiceMetadatos(nuevoIndice);
      const metadatos = archivosConMetadatos[nuevoIndice].metadata || {};
      setMetadatosExtraidos(metadatos);
      setMetadatosEditables({
        tecnica: 'TEM',
        voltaje: metadatos.HV || metadatos.hv || metadatos['HV (V)'] || '',
        aumento: metadatos.Magnification || metadatos.magnification || '',
        presion: metadatos['SEM chamber pressure'] || metadatos.presion || '',
        detector: metadatos['SEM detector'] || metadatos.detector || metadatos.sem_detector || '',
        comentarios: Object.entries(metadatos)
          .filter(([key, value]) => value && typeof value === 'string' && !key.startsWith('_'))
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n'),
      });
    }
  };

  const irAlSiguiente = () => {
    if (indiceMetadatos < archivosConMetadatos.length - 1) {
      const nuevoIndice = indiceMetadatos + 1;
      setIndiceMetadatos(nuevoIndice);
      const metadatos = archivosConMetadatos[nuevoIndice].metadata || {};
      setMetadatosExtraidos(metadatos);
      setMetadatosEditables({
        tecnica: 'TEM',
        voltaje: metadatos.HV || metadatos.hv || metadatos['HV (V)'] || '',
        aumento: metadatos.Magnification || metadatos.magnification || '',
        presion: metadatos['SEM chamber pressure'] || metadatos.presion || '',
        detector: metadatos['SEM detector'] || metadatos.detector || metadatos.sem_detector || '',
        comentarios: Object.entries(metadatos)
          .filter(([key, value]) => value && typeof value === 'string' && !key.startsWith('_'))
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n'),
      });
    }
  };

  const seleccionarArchivo = (index) => {
    if (index >= 0 && index < archivosConMetadatos.length) {
      setIndiceMetadatos(index);
      const metadatos = archivosConMetadatos[index].metadata || {};
      setMetadatosExtraidos(metadatos);
      setMetadatosEditables({
        tecnica: 'TEM',
        voltaje: metadatos.HV || metadatos.hv || metadatos['HV (V)'] || '',
        aumento: metadatos.Magnification || metadatos.magnification || '',
        presion: metadatos['SEM chamber pressure'] || metadatos.presion || '',
        detector: metadatos['SEM detector'] || metadatos.detector || metadatos.sem_detector || '',
        comentarios: Object.entries(metadatos)
          .filter(([key, value]) => value && typeof value === 'string' && !key.startsWith('_'))
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n'),
      });
    }
  };

  // ============================================================
  // FUNCIÓN: Eliminar archivo procesado
  // ============================================================
  const removeFile = (id) => {
    const index = files.findIndex(f => f.id === id);
    if (index === -1) return;
    const newFiles = files.filter(f => f.id !== id);
    setFiles(newFiles);
    setArchivosConMetadatos(newFiles.map(f => ({
      id: f.id,
      nombre: f.name,
      metadata: f.metadata,
      preview: f.preview,
      hdrFile: f.hdrFile,
    })));
    if (indiceMetadatos >= newFiles.length) {
      setIndiceMetadatos(Math.max(0, newFiles.length - 1));
    }
    if (newFiles.length > 0) {
      const nuevoIndice = Math.min(indiceMetadatos, newFiles.length - 1);
      setIndiceMetadatos(nuevoIndice);
      const metadatos = newFiles[nuevoIndice].metadata || {};
      setMetadatosExtraidos(metadatos);
      setMetadatosEditables({
        tecnica: 'TEM',
        voltaje: metadatos.HV || metadatos.hv || metadatos['HV (V)'] || '',
        aumento: metadatos.Magnification || metadatos.magnification || '',
        presion: metadatos['SEM chamber pressure'] || metadatos.presion || '',
        detector: metadatos['SEM detector'] || metadatos.detector || metadatos.sem_detector || '',
        comentarios: Object.entries(metadatos)
          .filter(([key, value]) => value && typeof value === 'string' && !key.startsWith('_'))
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n'),
      });
    } else {
      setMetadatosExtraidos(null);
      setMetadatosEditables({
        tecnica: 'TEM',
        voltaje: '',
        aumento: '',
        presion: '',
        detector: '',
        comentarios: '',
      });
    }
  };

  // ============================================================
  // FUNCIÓN: Formatear tiempo de grabación
  // ============================================================
  const formatRecordingTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // ============================================================
  // FUNCIÓN: Iniciar grabación de audio
  // ============================================================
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
        const audioURL = URL.createObjectURL(audioBlob);
        setAudioBlob(audioBlob);
        setAudioURL(audioURL);
        stream.getTracks().forEach(track => track.stop());
        const transcription = `\n\n[🎤 Nota de voz - ${new Date().toLocaleString()}]\nGrabación de audio disponible (${(audioBlob.size / 1024).toFixed(0)} KB)`;
        setNotasTexto(prev => prev + transcription);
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
      alert('❌ No se pudo acceder al micrófono. Por favor, verifica los permisos.');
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

  const deleteAudioRecording = () => {
    if (audioURL) {
      URL.revokeObjectURL(audioURL);
    }
    setAudioBlob(null);
    setAudioURL(null);
    setRecordingTime(0);
    const lines = notasTexto.split('\n');
    const filteredLines = lines.filter(line => !line.includes('🎤 Nota de voz'));
    setNotasTexto(filteredLines.join('\n'));
  };

  // ============================================================
  // FUNCIÓN: Buscar referencia por DOI
  // ============================================================
  const buscarPorDOI = async (doi) => {
    setBuscandoDOI(true);
    try {
      const cleanDoi = doi.trim().replace(/^doi:/i, '').trim();
      const response = await axios.get(`https://api.crossref.org/works/${cleanDoi}`);
      const data = response.data;
      if (data.status === 'ok' && data.message) {
        const msg = data.message;
        const autores = msg.author ? msg.author.map(a => {
          const nombre = a.given || '';
          const apellido = a.family || '';
          return `${apellido}, ${nombre}`.trim();
        }).filter(a => a) : ['Autor desconocido'];
        const titulo = msg.title && msg.title.length > 0 ? msg.title[0] : 'Sin título';
        const año = msg.issued && msg.issued['date-parts'] && msg.issued['date-parts'][0]
          ? msg.issued['date-parts'][0][0]
          : 's.f.';
        const revista = msg['container-title'] && msg['container-title'].length > 0
          ? msg['container-title'][0]
          : '';
        const volumen = msg.volume || '';
        const paginas = msg.page || '';
        let tipo = 'articulo';
        if (msg.type === 'book' || msg.type === 'monograph') {
          tipo = 'libro';
        } else if (msg.type === 'dissertation') {
          tipo = 'tesis';
        } else if (msg.type === 'proceedings-article') {
          tipo = 'conferencia';
        }
        const nuevaRef = {
          id: Date.now(),
          titulo: titulo,
          autores: autores.length > 0 ? autores : ['Autor no disponible'],
          año: String(año),
          doi: cleanDoi,
          revista: revista,
          volumen: volumen,
          paginas: paginas,
          tipo: tipo,
          editorial: '',
          ciudad: '',
        };
        setReferencias([...referencias, nuevaRef]);
        setDoiBuscando('');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error buscando DOI:', error);
      return false;
    } finally {
      setBuscandoDOI(false);
    }
  };

  // ============================================================
  // FUNCIÓN: Formatear referencia en ISO 690
  // ============================================================
  const formatISO690 = (ref) => {
    const autores = Array.isArray(ref.autores) ? ref.autores : [ref.autores];
    const autoresStr = autores.join('; ');
    const año = ref.año || 's.f.';
    const titulo = ref.titulo || 'Sin título';
    const doi = ref.doi ? `DOI: ${ref.doi}` : '';
    let resultado = `${autoresStr}; ${titulo}. `;
    if (ref.tipo === 'libro') {
      resultado += `${ref.editorial || ''}${ref.ciudad ? `, ${ref.ciudad}` : ''}. `;
    } else {
      resultado += `${ref.revista || ''}${ref.volumen ? `, ${ref.volumen}` : ''}${ref.paginas ? `, ${ref.paginas}` : ''}. `;
    }
    resultado += `(${año}). ${doi}`;
    return resultado.trim().replace(/\s+/g, ' ');
  };

  // ============================================================
  // FUNCIÓN: Eliminar referencia
  // ============================================================
  const removeReferencia = (id) => {
    setReferencias(referencias.filter(ref => ref.id !== id));
  };

  // ============================================================
  // FUNCIÓN: Eliminar archivo de bibliografía
  // ============================================================
  const removeBibFile = (id) => {
    setBibFiles(bibFiles.filter(file => file.id !== id));
    localStorage.removeItem(`bib_${id}`);
  };

  const clearAllBibFiles = () => {
    if (bibFiles.length === 0) return;
    if (window.confirm('¿Estás seguro de que quieres eliminar todos los archivos de bibliografía subidos?')) {
      bibFiles.forEach(file => localStorage.removeItem(`bib_${file.id}`));
      setBibFiles([]);
    }
  };

  // ============================================================
  // FUNCIÓN: Subir archivos de bibliografía (SIN COMPRESIÓN)
  // ============================================================
  const handleBibUpload = async (e) => {
    const fileList = Array.from(e.target.files);
    setIsBibUploading(true);
    const nuevosBibFiles = [];

    for (const file of fileList) {
      try {
        const extension = file.name.split('.').pop().toLowerCase();

        // Leer archivo como base64
        const base64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target.result);
          reader.readAsDataURL(file);
        });

        const fileObj = {
          id: Date.now() + Math.random(),
          nombre: file.name,
          tamaño: (file.size / 1024).toFixed(1) + ' KB',
          tipo: file.type || 'application/octet-stream',
          extension: extension,
          contenido: base64,
        };

        localStorage.setItem(`bib_${fileObj.id}`, JSON.stringify({
          id: fileObj.id,
          nombre: fileObj.nombre,
          tipo: fileObj.tipo,
          extension: fileObj.extension,
          contenido: base64,
        }));

        nuevosBibFiles.push(fileObj);

      } catch (error) {
        console.error('Error procesando archivo:', error);
        alert(`❌ Error al procesar ${file.name}`);
      }
    }

    setBibFiles(prev => [...prev, ...nuevosBibFiles]);
    setIsBibUploading(false);

    if (nuevosBibFiles.length > 0) {
      alert(`✅ ${nuevosBibFiles.length} archivo(s) de bibliografía subido(s) correctamente`);
    }
  };

  // ============================================================
  // FUNCIÓN: Subir archivos de almacenamiento general (SIN COMPRESIÓN)
  // ============================================================
  const handleStorageUpload = async (e) => {
    const fileList = Array.from(e.target.files);
    setIsStorageUploading(true);
    const nuevosStorageFiles = [];

    for (const file of fileList) {
      try {
        const extension = file.name.split('.').pop().toLowerCase();

        // Leer archivo como base64
        const base64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target.result);
          reader.readAsDataURL(file);
        });

        const fileObj = {
          id: Date.now() + Math.random(),
          nombre: file.name,
          tamaño: (file.size / 1024).toFixed(1) + ' KB',
          tipo: file.type || 'application/octet-stream',
          extension: extension,
          contenido: base64,  // Guardamos el base64 directamente
          tamanioOriginal: file.size,
        };

        localStorage.setItem(`storage_${fileObj.id}`, JSON.stringify({
          id: fileObj.id,
          nombre: fileObj.nombre,
          tipo: fileObj.tipo,
          extension: fileObj.extension,
          contenido: base64,
          tamanioOriginal: file.size,
        }));

        nuevosStorageFiles.push(fileObj);

      } catch (error) {
        console.error('Error procesando archivo de almacenamiento:', error);
        alert(`❌ Error al procesar ${file.name}`);
      }
    }

    setStorageFiles(prev => [...prev, ...nuevosStorageFiles]);
    setIsStorageUploading(false);

    if (nuevosStorageFiles.length > 0) {
      alert(`✅ ${nuevosStorageFiles.length} archivo(s) guardado(s) correctamente`);
    }
  };

  // ============================================================
  // FUNCIÓN: Eliminar archivo de almacenamiento
  // ============================================================
  const removeStorageFile = (id) => {
    setStorageFiles(storageFiles.filter(file => file.id !== id));
    localStorage.removeItem(`storage_${id}`);
  };

  const clearAllStorageFiles = () => {
    if (storageFiles.length === 0) return;
    if (window.confirm('¿Estás seguro de que quieres eliminar todos los archivos de almacenamiento subidos?')) {
      storageFiles.forEach(file => localStorage.removeItem(`storage_${file.id}`));
      setStorageFiles([]);
    }
  };

  // ============================================================
  // FUNCIÓN: Guardar sesión
  // ============================================================
  const handleSubmit = (e) => {
    e.preventDefault();

    if (files.length === 0 && !notasTexto.trim() && !audioBlob && bibFiles.length === 0 && storageFiles.length === 0) {
      if (!window.confirm('⚠️ No has subido ningún archivo, añadido notas ni grabado audio. ¿Quieres continuar de todas formas?')) {
        return;
      }
    }

    const sessionId = Date.now();
    const sessionCode = `SES-${sessionId.toString().slice(-6)}`;
    const fechaActual = new Date().toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const todosLosArchivos = [
      ...files.map(f => ({
        id: f.id,
        nombre: f.name,
        tamaño: f.size,
        tipo: f.type,
        preview: f.preview || null,
        metadatos: f.metadata || {},
        categoria: 'micrografia',
        hdrFile: f.hdrFile || null,
      })),
      ...bibFiles.map(f => ({
        id: f.id,
        nombre: f.nombre,
        tamaño: f.tamaño,
        tipo: f.tipo,
        extension: f.extension,
        contenido: f.contenido || null,
        categoria: 'bibliografia',
      })),
      ...storageFiles.map(f => ({
        id: f.id,
        nombre: f.nombre,
        tamaño: f.tamaño,
        tipo: f.tipo,
        extension: f.extension,
        contenidoComprimido: f.contenidoComprimido || null,
        categoria: 'almacenamiento',
      })),
    ];

    const sessionData = {
      id: sessionId,
      codigo: sessionCode,
      nombre: `Sesión ${fechaActual}`,
      fecha: new Date().toISOString(),
      fechaFormateada: fechaActual,
      investigador: user?.nombre || 'Investigador',
      email: user?.email || 'sin-email',
      notas: notasTexto.trim() || '',
      metadatos: metadatosEditables,
      metadatosExtraidos: metadatosExtraidos,
      archivos: todosLosArchivos,
      referencias: referencias,
      bibFiles: bibFiles.map(f => ({
        id: f.id,
        nombre: f.nombre,
        tamaño: f.tamaño,
        extension: f.extension,
      })),
      storageFiles: storageFiles.map(f => ({
        id: f.id,
        nombre: f.nombre,
        tamaño: f.tamaño,
        tipo: f.tipo,
        extension: f.extension,
        contenido: f.contenido || null,
        categoria: 'almacenamiento',
      })),
      audio: audioBlob ? {
        nombre: `nota_voz_${sessionId}.webm`,
        tamaño: audioBlob.size,
        url: audioURL,
      } : null,
      audios: audioBlob ? [{
        id: sessionId,
        nombre: `nota_voz_${sessionId}.webm`,
        fecha: fechaActual,
        tamaño: audioBlob.size,
      }] : [],
      createdAt: new Date().toISOString(),
    };

    console.log('📋 Datos de la sesión:', sessionData);

    try {
      const muestrasGuardadas = JSON.parse(localStorage.getItem('muestras') || '[]');
      muestrasGuardadas.push({
        id: sessionData.id,
        codigo: sessionData.codigo,
        nombre: sessionData.nombre,
        fecha: sessionData.fecha,
        fechaFormateada: sessionData.fechaFormateada,
        tecnica: metadatosEditables.tecnica || 'No especificada',
        investigador: sessionData.investigador,
        email: sessionData.email,
        archivos: sessionData.archivos,
        bibFiles: sessionData.bibFiles,
        storageFiles: sessionData.storageFiles,
        metadatos: sessionData.metadatos,
        metadatosExtraidos: sessionData.metadatosExtraidos,
        referencias: sessionData.referencias,
        notas: sessionData.notas,
        audio: sessionData.audio,
        audios: sessionData.audios,
        createdAt: sessionData.createdAt,
      });
      localStorage.setItem('muestras', JSON.stringify(muestrasGuardadas));

      if (audioBlob) {
        const reader = new FileReader();
        reader.onload = function() {
          const audioData = {
            id: sessionId,
            data: reader.result,
            nombre: `nota_voz_${sessionId}.webm`,
          };
          localStorage.setItem(`audio_${sessionId}`, JSON.stringify(audioData));
        };
        reader.readAsDataURL(audioBlob);
      }

      alert(`✅ Sesión guardada exitosamente\n📄 Código: ${sessionCode}\n📁 Archivos: ${todosLosArchivos.length}`);
      navigate('/mis-muestras');
    } catch (error) {
      console.error('Error al guardar la sesión:', error);
      alert('❌ Error al guardar la sesión. Por favor, intenta de nuevo.');
    }
  };

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="flex-1">
      <div className="flex items-center gap-2 text-sm text-on-surface-variant mb-6">
        <span className="text-accent-ia">Mi Dashboard</span>
        <MaterialIcon icon="chevron_right" className="text-sm" />
        <span className="font-medium text-primary">Sesión Experimental</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-display text-primary">Nueva Sesión Experimental</h1>
          <p className="text-on-surface-variant mt-1">
            Complete los detalles técnicos y suba las muestras capturadas en el microscopio.
          </p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
          <button
            type="button"
            className="px-4 py-2 border border-outline-variant rounded-lg text-small font-medium text-on-surface-variant hover:bg-surface-container-low transition-colors flex items-center gap-2"
            onClick={() => navigate('/dashboard')}
          >
            <MaterialIcon icon="close" className="text-sm" />
            Cancelar
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ============================================================
            1. CARGA DE DATOS Y MICROGRAFÍAS
            ============================================================ */}
        <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
              <MaterialIcon icon="image" />
            </div>
            <h2 className="font-h3 text-h3 text-primary">Carga de Datos y Micrografías</h2>
            <span className="text-xs text-on-surface-variant ml-auto">📄 .hdr automático</span>
          </div>

          <div className="flex flex-wrap gap-3 mb-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              <MaterialIcon icon="upload_file" className="text-sm" />
              Seleccionar archivos
            </button>
            <button
              type="button"
              onClick={handleFolderSelect}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              <MaterialIcon icon="folder" className="text-sm" />
              Seleccionar carpeta
            </button>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            multiple
            accept=".dm3,.dm4,.tiff,.tif,.jpg,.jpeg,.ser,.png,.spm,.hdr"
            onChange={handleFileSelect}
          />

          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
              isDragging
                ? 'border-accent-ia bg-accent-ia/5'
                : 'border-outline-variant hover:border-accent-ia/50 bg-surface-container-low'
            }`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <MaterialIcon icon="upload" className="text-4xl text-on-surface-variant/40 mx-auto mb-3" />
            <p className="text-body text-on-surface">
              <span className="font-medium text-accent-ia">Arrastra archivos aquí</span> o usa los botones superiores
            </p>
            <p className="text-caption text-on-surface-variant mt-1">
              Formatos admitidos: .dm3, .dm4, .tiff, .tif, .jpg, .ser, .spm (Máx. 500MB)
            </p>
            <p className="text-xs text-accent-ia mt-2">
              💡 Si arrastras una imagen con su archivo .hdr, o seleccionas una carpeta, se leerán automáticamente
            </p>
          </div>

          {selectedFiles.length > 0 && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-small font-medium text-blue-700 mb-2">Archivos seleccionados:</p>
              <div className="flex flex-wrap gap-2">
                {selectedFiles.map((fileData, index) => (
                  <span key={index} className="inline-flex items-center gap-1 text-xs bg-white px-2 py-1 rounded border border-blue-200">
                    {fileData.image.name}
                    {fileData.hdr && <span className="text-green-600 text-[10px] font-medium">📄 .hdr</span>}
                    <button
                      type="button"
                      onClick={() => removeSelectedFile(index)}
                      className="text-blue-400 hover:text-error transition-colors"
                    >
                      <MaterialIcon icon="close" className="text-sm" />
                    </button>
                  </span>
                ))}
              </div>
              {selectedFiles.some(f => f.hdr) && (
                <p className="text-xs text-green-600 mt-2">✅ Se han detectado archivos .hdr asociados automáticamente</p>
              )}
              {!selectedFiles.some(f => f.hdr) && (
                <p className="text-xs text-amber-600 mt-2">
                  ⚠️ No se ha detectado ningún archivo .hdr. Si tu imagen tiene uno, arrástralo junto con ella o selecciona la carpeta completa.
                </p>
              )}
            </div>
          )}

          <div className="flex gap-3 mt-4">
            <button
              type="button"
              onClick={procesarArchivos}
              disabled={isProcessing || selectedFiles.length === 0}
              className={`px-6 py-2.5 rounded-xl text-small font-medium flex items-center gap-2 ${
                isProcessing || selectedFiles.length === 0
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-accent-ia text-white hover:opacity-90'
              } transition`}
            >
              {isProcessing ? (
                <>
                  <span className="animate-spin">⟳</span>
                  Procesando...
                </>
              ) : (
                <>
                  <MaterialIcon icon="play_arrow" className="text-sm" />
                  Procesar {selectedFiles.length > 0 ? `(${selectedFiles.length})` : ''}
                </>
              )}
            </button>
            {selectedFiles.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedFiles([])}
                className="px-4 py-2.5 border border-outline-variant rounded-xl text-small font-medium text-on-surface-variant hover:bg-surface-container-low transition-colors"
              >
                Limpiar selección
              </button>
            )}
          </div>

          {files.length > 0 && (
            <div className="mt-4 grid grid-cols-1 gap-2">
              <p className="text-small font-medium text-on-surface-variant">Archivos procesados:</p>
              {files.map((file, index) => (
                <div
                  key={file.id}
                  className={`flex items-center gap-4 bg-surface-container-low rounded-lg px-4 py-3 border transition cursor-pointer ${
                    index === indiceMetadatos && archivosConMetadatos.length > 0
                      ? 'border-accent-ia bg-accent-ia/5'
                      : 'border-outline-variant/30 hover:border-accent-ia/30'
                  }`}
                  onClick={() => seleccionarArchivo(index)}
                >
                  <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 border border-outline-variant/30">
                    {file.preview ? (
                      <img src={file.preview} alt={file.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl text-on-surface-variant/40">
                        <MaterialIcon icon="description" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-body font-medium text-primary truncate">{file.name}</p>
                    <p className="text-caption text-on-surface-variant">{file.size}</p>
                    {file.hdrFile && (
                      <span className="text-xs text-accent-ia bg-accent-ia/10 px-2 py-0.5 rounded inline-block mt-1">
                        📄 .hdr: {file.hdrFile.name}
                      </span>
                    )}
                    {file.metadata && (
                      <p className="text-xs text-accent-ia mt-1 flex items-center gap-2 flex-wrap">
                        {file.metadata.dimensiones && file.metadata.dimensiones !== 'No disponible' && (
                          <span className="bg-accent-ia/10 px-1.5 py-0.5 rounded">{file.metadata.dimensiones}</span>
                        )}
                        {file.metadata.voltaje && file.metadata.voltaje !== 'No disponible' && (
                          <span className="bg-accent-ia/10 px-1.5 py-0.5 rounded">{file.metadata.voltaje}</span>
                        )}
                      </p>
                    )}
                    {index === indiceMetadatos && archivosConMetadatos.length > 0 && (
                      <span className="text-xs text-accent-ia font-medium">← Visualizando</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <MaterialIcon icon="check_circle" className="text-success" />
                    <button
                      type="button"
                      onClick={() => removeFile(file.id)}
                      className="p-1 rounded-full hover:bg-surface-container-high transition-colors text-on-surface-variant hover:text-error"
                    >
                      <MaterialIcon icon="delete" className="text-sm" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ============================================================
            2. METADATOS EXTRAÍDOS
            ============================================================ */}
        {metadatosExtraidos && (
          <div className="bg-white rounded-xl border border-accent-ia/30 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
                  <MaterialIcon icon="auto_awesome" />
                </div>
                <h2 className="font-h3 text-h3 text-primary">Metadatos Extraídos</h2>
                <span className="text-xs text-on-surface-variant ml-auto bg-surface-container-low px-2 py-1 rounded">
                  ✏️ Editables
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={irAlAnterior}
                  disabled={indiceMetadatos === 0}
                  className={`p-2 rounded-lg transition ${
                    indiceMetadatos === 0
                      ? 'text-gray-300 cursor-not-allowed'
                      : 'hover:bg-surface-container-low text-on-surface-variant'
                  }`}
                >
                  <MaterialIcon icon="chevron_left" />
                </button>
                <span className="text-small font-medium text-on-surface-variant">
                  {archivosConMetadatos.length > 0
                    ? `${indiceMetadatos + 1} / ${archivosConMetadatos.length}`
                    : '0 / 0'}
                </span>
                <button
                  type="button"
                  onClick={irAlSiguiente}
                  disabled={indiceMetadatos === archivosConMetadatos.length - 1}
                  className={`p-2 rounded-lg transition ${
                    indiceMetadatos === archivosConMetadatos.length - 1
                      ? 'text-gray-300 cursor-not-allowed'
                      : 'hover:bg-surface-container-low text-on-surface-variant'
                  }`}
                >
                  <MaterialIcon icon="chevron_right" />
                </button>
                <span className="text-xs text-on-surface-variant ml-2 truncate max-w-[120px]">
                  {archivosConMetadatos.length > 0
                    ? archivosConMetadatos[indiceMetadatos]?.nombre || 'Sin nombre'
                    : 'Sin archivos'}
                </span>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/30">
              <div className="flex items-center justify-between mb-2">
                <label className="text-small font-medium text-on-surface-variant">
                  Metadatos Extraídos (completos)
                </label>
                <span className="text-xs text-accent-ia bg-accent-ia/10 px-2 py-0.5 rounded">
                  Auto-extraído
                </span>
              </div>
              <div className="bg-white rounded-lg p-3 max-h-96 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-outline-variant">
                      <th className="text-left text-on-surface-variant font-medium py-1 pr-4">Campo</th>
                      <th className="text-left text-on-surface-variant font-medium py-1">Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(metadatosExtraidos)
                      .filter(([key, value]) => value && value !== '' && value !== null && typeof value !== 'object')
                      .map(([key, value]) => (
                        <tr key={key} className="border-b border-outline-variant/20 last:border-0">
                          <td className="py-1 pr-4 text-on-surface-variant font-medium whitespace-nowrap">{key}</td>
                          <td className="py-1 text-primary break-all">{String(value)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-on-surface-variant mt-2">
                ✅ {Object.entries(metadatosExtraidos).filter(([k, v]) => v && typeof v === 'string').length} metadatos extraídos.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/30">
                <div className="flex items-center justify-between">
                  <label className="text-small font-medium text-on-surface-variant">Voltaje de aceleración</label>
                  <span className="text-xs text-accent-ia bg-accent-ia/10 px-2 py-0.5 rounded">
                    Extraído: {metadatosExtraidos.HV || metadatosExtraidos.hv || 'No disponible'}
                  </span>
                </div>
                <input
                  type="text"
                  className="w-full mt-1 border border-outline-variant rounded-lg px-3 py-1.5 text-body text-primary bg-white focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                  placeholder="Ej: 30000 V"
                  value={metadatosEditables.voltaje}
                  onChange={(e) => setMetadatosEditables({ ...metadatosEditables, voltaje: e.target.value })}
                />
              </div>

              <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/30">
                <div className="flex items-center justify-between">
                  <label className="text-small font-medium text-on-surface-variant">Aumento</label>
                  <span className="text-xs text-accent-ia bg-accent-ia/10 px-2 py-0.5 rounded">
                    Extraído: {metadatosExtraidos.Magnification || metadatosExtraidos.magnification || 'No disponible'}
                  </span>
                </div>
                <input
                  type="text"
                  className="w-full mt-1 border border-outline-variant rounded-lg px-3 py-1.5 text-body text-primary bg-white focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                  placeholder="Ej: 144.7147986"
                  value={metadatosEditables.aumento}
                  onChange={(e) => setMetadatosEditables({ ...metadatosEditables, aumento: e.target.value })}
                />
              </div>

              <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/30">
                <div className="flex items-center justify-between">
                  <label className="text-small font-medium text-on-surface-variant">Detector utilizado</label>
                  <span className="text-xs text-accent-ia bg-accent-ia/10 px-2 py-0.5 rounded">
                    Extraído: {metadatosExtraidos['SEM detector'] || metadatosExtraidos.sem_detector || metadatosExtraidos.detector || 'No disponible'}
                  </span>
                </div>
                <input
                  type="text"
                  className="w-full mt-1 border border-outline-variant rounded-lg px-3 py-1.5 text-body text-primary bg-white focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                  placeholder="Ej: CL, SE"
                  value={metadatosEditables.detector}
                  onChange={(e) => setMetadatosEditables({ ...metadatosEditables, detector: e.target.value })}
                />
              </div>

              <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/30">
                <div className="flex items-center justify-between">
                  <label className="text-small font-medium text-on-surface-variant">Formato</label>
                  <span className="text-xs text-accent-ia bg-accent-ia/10 px-2 py-0.5 rounded">
                    {metadatosExtraidos.Format || metadatosExtraidos._format || 'No disponible'}
                  </span>
                </div>
                <input
                  type="text"
                  className="w-full mt-1 border border-outline-variant rounded-lg px-3 py-1.5 text-body text-primary bg-white focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition"
                  placeholder="Formato del archivo"
                  value={metadatosExtraidos.Format || metadatosExtraidos._format || ''}
                  disabled
                  readOnly
                />
              </div>

              <div className="md:col-span-2 bg-surface-container-low rounded-lg p-3 border border-outline-variant/30">
                <div className="flex items-center justify-between">
                  <label className="text-small font-medium text-on-surface-variant">Comentarios / Observaciones</label>
                  <span className="text-xs text-accent-ia bg-accent-ia/10 px-2 py-0.5 rounded">
                    Extraído: {metadatosExtraidos.comentarios || 'No disponible'}
                  </span>
                </div>
                <textarea
                  className="w-full mt-1 border border-outline-variant rounded-lg px-3 py-1.5 text-body text-primary bg-white focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition resize-none"
                  rows={2}
                  placeholder="Añade comentarios sobre la muestra o condiciones..."
                  value={metadatosEditables.comentarios}
                  onChange={(e) => setMetadatosEditables({ ...metadatosEditables, comentarios: e.target.value })}
                />
              </div>
            </div>

            <div className="mt-4 p-3 bg-accent-ia/5 rounded-lg border border-accent-ia/20">
              <p className="text-caption text-on-surface-variant flex items-center gap-2">
                <MaterialIcon icon="info" className="text-sm text-accent-ia" />
                Los metadatos se han extraído automáticamente del archivo (y de su .hdr si existe).
                Puedes editarlos antes de guardar.
              </p>
            </div>
          </div>
        )}

        {/* ============================================================
            3. CUADERNO DE LABORATORIO
            ============================================================ */}
        <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
              <MaterialIcon icon="description" />
            </div>
            <h2 className="font-h3 text-h3 text-primary">Cuaderno de Laboratorio</h2>
          </div>

          <div className="mb-4">
            <label className="block text-small font-medium text-on-surface-variant mb-2">Notas de Texto</label>
            <textarea
              className="w-full border border-outline-variant rounded-xl px-4 py-3 text-body text-primary bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition min-h-[120px]"
              placeholder="Describa las observaciones, condiciones de la muestra o incidencias durante la sesión..."
              value={notasTexto}
              onChange={(e) => setNotasTexto(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-small font-medium text-on-surface-variant mb-2">Notas de Voz</label>
            <div className="flex flex-wrap items-center gap-3">
              {!isRecording && !audioURL && (
                <button
                  type="button"
                  onClick={startRecording}
                  className="flex items-center gap-2 px-4 py-2 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity"
                >
                  <MaterialIcon icon="mic" className="text-sm" />
                  Iniciar grabación
                </button>
              )}
              {isRecording && (
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-2 px-4 py-2 bg-error/10 border border-error/30 rounded-lg">
                    <span className="w-3 h-3 bg-error rounded-full animate-pulse"></span>
                    <span className="text-small font-medium text-error">
                      Grabando... {formatRecordingTime(recordingTime)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="flex items-center gap-2 px-4 py-2 bg-error text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity"
                  >
                    <MaterialIcon icon="stop" className="text-sm" />
                    Detener
                  </button>
                </div>
              )}
              {audioURL && !isRecording && (
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                  <div className="flex items-center gap-3 bg-surface-container-low rounded-lg px-3 py-2 border border-outline-variant/30 flex-1 min-w-[200px]">
                    <MaterialIcon icon="play_circle" className="text-accent-ia text-2xl" />
                    <audio controls className="flex-1 min-w-[120px] h-8">
                      <source src={audioURL} type="audio/webm" />
                      Tu navegador no soporta reproducción de audio.
                    </audio>
                  </div>
                  <button
                    type="button"
                    onClick={deleteAudioRecording}
                    className="p-2 rounded-lg hover:bg-surface-container-low transition-colors text-on-surface-variant hover:text-error"
                    title="Eliminar grabación"
                  >
                    <MaterialIcon icon="delete" className="text-sm" />
                  </button>
                </div>
              )}
            </div>
            {audioBlob && !isRecording && (
              <p className="text-xs text-on-surface-variant mt-2">
                ✅ Grabación guardada ({ (audioBlob.size / 1024).toFixed(0) } KB) - Adjuntada al cuaderno de notas
              </p>
            )}
            <p className="text-xs text-on-surface-variant mt-1">
              La grabación se adjuntará automáticamente al cuaderno de notas
            </p>
          </div>
        </div>

        {/* ============================================================
            4. TÉCNICA
            ============================================================ */}
        <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
              <MaterialIcon icon="tune" />
            </div>
            <h2 className="font-h3 text-h3 text-primary">Técnica Seleccionada</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {['TEM', 'SEM', 'AFM', 'XRD'].map((tecnica) => (
              <button
                key={tecnica}
                type="button"
                className={`px-4 py-2 rounded-lg text-small font-medium transition-colors ${
                  metadatosEditables.tecnica === tecnica
                    ? 'bg-accent-ia text-white'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                }`}
                onClick={() => setMetadatosEditables({ ...metadatosEditables, tecnica: tecnica })}
              >
                {tecnica}
              </button>
            ))}
          </div>
        </div>

        {/* ============================================================
            5. REFERENCIAS BIBLIOGRÁFICAS (CON DOI Y ARCHIVOS)
            ============================================================ */}
        <div className="bg-white rounded-xl border border-outline-variant/30 p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-accent-ia/10 rounded-lg text-accent-ia">
              <MaterialIcon icon="book" />
            </div>
            <h2 className="font-h3 text-h3 text-primary">Referencias Bibliográficas</h2>
            <span className="text-xs text-on-surface-variant ml-auto bg-surface-container-low px-2 py-1 rounded">
              ISO 690
            </span>
          </div>

          <div className="mb-3 p-2 bg-accent-ia/5 rounded-lg border border-accent-ia/20">
            <p className="text-xs text-on-surface-variant">
              <span className="font-medium">Formato ISO 690:</span> Autor; Título. Revista, Volumen, Páginas. (Año). DOI
            </p>
          </div>

          {/* BÚSQUEDA POR DOI */}
          <div className="border-b border-outline-variant pb-4 mb-4">
            <p className="text-small font-medium text-on-surface-variant mb-2">🔍 Buscar por DOI</p>
            <div className="flex gap-3">
              <input
                type="text"
                ref={doiInputRef}
                className="flex-1 border border-outline-variant rounded-lg px-3 py-2 text-body text-primary bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-accent-ia/50 transition text-sm"
                placeholder="Ej: 10.1016/j.carbon.2024.01.015"
                value={doiBuscando}
                onChange={(e) => setDoiBuscando(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && buscarPorDOI(doiBuscando)}
                disabled={buscandoDOI}
              />
              <button
                type="button"
                onClick={() => buscarPorDOI(doiBuscando)}
                disabled={buscandoDOI || !doiBuscando.trim()}
                className={`px-4 py-2 rounded-lg text-small font-medium flex items-center gap-2 ${
                  buscandoDOI || !doiBuscando.trim()
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : 'bg-accent-ia text-white hover:opacity-90'
                } transition`}
              >
                {buscandoDOI ? (
                  <>
                    <span className="animate-spin">⟳</span>
                    Buscando...
                  </>
                ) : (
                  <>
                    <MaterialIcon icon="search" className="text-sm" />
                    Buscar
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-on-surface-variant mt-1">
              Introduce un DOI para buscar automáticamente la referencia en Crossref
            </p>
          </div>

          {/* LISTA DE REFERENCIAS AÑADIDAS POR DOI */}
          {referencias.length > 0 && (
            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto pr-1">
              <p className="text-xs font-medium text-on-surface-variant">Referencias añadidas:</p>
              {referencias.map((ref) => (
                <div key={ref.id} className="bg-surface-container-low rounded-lg p-3 border border-outline-variant/30 hover:border-accent-ia/30 transition">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-xs bg-accent-ia/10 text-accent-ia px-2 py-0.5 rounded">
                          {ref.tipo === 'libro' ? '📖 Libro' : ref.tipo === 'tesis' ? '📄 Tesis' : ref.tipo === 'conferencia' ? '🎤 Conferencia' : '📝 Artículo'}
                        </span>
                        <span className="text-xs text-on-surface-variant">
                          {ref.año || 's.f.'}
                        </span>
                        {ref.doi && (
                          <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-mono">
                            DOI: {ref.doi}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-primary break-words">
                        {formatISO690(ref)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeReferencia(ref.id)}
                      className="p-1 rounded-full hover:bg-surface-container-high transition-colors text-on-surface-variant hover:text-error flex-shrink-0"
                    >
                      <MaterialIcon icon="close" className="text-sm" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {referencias.length === 0 && (
            <p className="text-on-surface-variant text-sm italic text-center py-2 border-b border-outline-variant mb-4">
              No hay referencias añadidas. Usa la búsqueda por DOI.
            </p>
          )}

          {/* ARCHIVOS ADJUNTOS (BIBLIOGRAFÍA + ALMACENAMIENTO) */}
          <div className="pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* BIBLIOGRAFÍA */}
              <div className="border border-outline-variant/30 rounded-lg p-4 bg-surface-container-low">
                <div className="flex items-center gap-2 mb-2">
                  <MaterialIcon icon="upload_file" className="text-accent-ia" />
                  <h3 className="font-h3 text-h3 text-primary text-sm">Subir bibliografía</h3>
                  <span className="text-xs text-on-surface-variant ml-auto">{bibFiles.length} archivos</span>
                </div>
                <p className="text-xs text-on-surface-variant mb-3">
                  Archivos .bib, .ris, .enw, .txt (referencias bibliográficas)
                </p>
                <input
                  type="file"
                  ref={bibInputRef}
                  className="hidden"
                  accept=".bib,.ris,.enw,.txt"
                  multiple
                  onChange={handleBibUpload}
                />
                <button
                  type="button"
                  onClick={() => bibInputRef.current?.click()}
                  className="w-full px-4 py-2 border-2 border-dashed border-outline-variant rounded-lg hover:border-accent-ia/50 hover:bg-accent-ia/5 transition-all text-small text-on-surface-variant flex items-center justify-center gap-2"
                >
                  <MaterialIcon icon="upload_file" className="text-sm" />
                  {bibFiles.length > 0 ? `${bibFiles.length} archivo(s)` : 'Seleccionar archivos'}
                </button>
                {isBibUploading && (
                  <span className="text-xs text-accent-ia flex items-center gap-1 mt-2">
                    <span className="animate-spin">⟳</span>
                    Subiendo...
                  </span>
                )}
                {bibFiles.length > 0 && (
                  <div className="mt-3 space-y-2 max-h-32 overflow-y-auto">
                    {bibFiles.map((file) => (
                      <div key={file.id} className="flex items-center justify-between bg-white rounded-lg px-2 py-1 border border-outline-variant/30">
                        <span className="text-xs text-primary truncate">{file.nombre}</span>
                        <button
                          type="button"
                          onClick={() => removeBibFile(file.id)}
                          className="text-on-surface-variant hover:text-error transition-colors"
                        >
                          <MaterialIcon icon="close" className="text-sm" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ALMACENAMIENTO GENERAL */}
              <div className="border border-outline-variant/30 rounded-lg p-4 bg-surface-container-low">
                <div className="flex items-center gap-2 mb-2">
                  <MaterialIcon icon="folder" className="text-blue-500" />
                  <h3 className="font-h3 text-h3 text-primary text-sm">Archivos generales</h3>
                  <span className="text-xs text-on-surface-variant ml-auto">{storageFiles.length} archivos</span>
                </div>
                <p className="text-xs text-on-surface-variant mb-3">
                  Cualquier archivo (.pdf, .docx, .txt, .zip, etc.) para almacenar y descargar
                </p>
                <input
                  type="file"
                  ref={storageInputRef}
                  className="hidden"
                  accept=".pdf,.docx,.txt,.zip,.rar,.7z,.csv,.xlsx,.pptx,.jpg,.png"
                  multiple
                  onChange={handleStorageUpload}
                />
                <button
                  type="button"
                  onClick={() => storageInputRef.current?.click()}
                  className="w-full px-4 py-2 border-2 border-dashed border-outline-variant rounded-lg hover:border-blue-500/50 hover:bg-blue-50/50 transition-all text-small text-on-surface-variant flex items-center justify-center gap-2"
                >
                  <MaterialIcon icon="upload_file" className="text-sm" />
                  {storageFiles.length > 0 ? `${storageFiles.length} archivo(s)` : 'Seleccionar archivos'}
                </button>
                {isStorageUploading && (
                  <span className="text-xs text-accent-ia flex items-center gap-1 mt-2">
                    <span className="animate-spin">⟳</span>
                    Subiendo...
                  </span>
                )}
                {storageFiles.length > 0 && (
                  <div className="mt-3 space-y-2 max-h-32 overflow-y-auto">
                    {storageFiles.map((file) => (
                      <div key={file.id} className="flex items-center justify-between bg-white rounded-lg px-2 py-1 border border-outline-variant/30">
                        <span className="text-xs text-primary truncate">{file.nombre}</span>
                        <button
                          type="button"
                          onClick={() => removeStorageFile(file.id)}
                          className="text-on-surface-variant hover:text-error transition-colors"
                        >
                          <MaterialIcon icon="close" className="text-sm" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <p className="text-xs text-on-surface-variant mt-4 text-center">
              ✅ Los archivos se guardarán en la sesión y podrás descargarlos desde la ficha de muestra.
            </p>
          </div>
        </div>

        {/* ============================================================
            6. ACCIONES FINALES
            ============================================================ */}
        <div className="flex items-center justify-end gap-4 pt-4 border-t border-outline-variant">
          <button
            type="button"
            className="px-6 py-2.5 bg-surface-container-low text-on-surface-variant rounded-xl text-small font-medium hover:bg-surface-container-high transition-colors"
            onClick={() => navigate('/dashboard')}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-accent-ia text-white rounded-xl text-small font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <MaterialIcon icon="send" className="text-sm" />
            Guardar Sesión
          </button>
        </div>
      </form>
    </div>
  );
};

export default NuevaSesion;