import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MaterialIcon from '../../components/Icons/MaterialIcon';

const Landing = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  // Equipos destacados
  const equiposDestacados = [
    {
      nombre: 'Tescan Vega 4',
      categoria: 'Microscopía Electrónica',
      descripcion: 'Microscopía Electrónica de Barrido (SEM) de cuarta generación',
      caracteristicas: ['Resolución sub-microcentésima', 'Cámara de gran tamaño'],
      icon: 'microscope',
    },
    {
      nombre: 'TEM Talos F200X',
      categoria: 'Microscopía Electrónica',
      descripcion: 'Microscopía Electrónica de Transmisión para análisis atómico',
      caracteristicas: ['200kV', 'EDS integrado', 'Resolución atómica'],
      icon: 'science',
    },
    {
      nombre: 'X-Ray Diffractometer',
      categoria: 'Difracción de Rayos X',
      descripcion: 'Análisis de estructura cristalina y composición de materiales',
      caracteristicas: ['Alta precisión', 'Análisis multipropósito'],
      icon: 'view_in_ar',
    },
  ];

  // Servicios
  const servicios = [
    {
      titulo: 'Microscopía de Barrido (SEM)',
      descripcion: 'Topografía de superficies y microanálisis químico elemental con detectores EDS integrados.',
      icon: 'photo_camera',
    },
    {
      titulo: 'Microscopía de Transmisión (TEM)',
      descripcion: 'Análisis ultra-estructural y difracción de electrones para estudios nanométricos.',
      icon: 'view_in_ar',
    },
    {
      titulo: 'Difracción de Rayos X (XRD)',
      descripcion: 'Identificación de fases cristalinas y análisis de estructura de materiales.',
      icon: 'waves',
    },
    {
      titulo: 'Preparación de Muestras',
      descripcion: 'Servicio especializado de preparación y acondicionamiento de muestras para análisis.',
      icon: 'build',
    },
  ];

  // Estadísticas
  const estadisticas = [
    { valor: '25+', label: 'Años de Experiencia', icon: 'history' },
    { valor: '500+', label: 'Investigadores Colaboradores', icon: 'people' },
    { valor: '50+', label: 'Equipos Especializados', icon: 'precision_manufacturing' },
    { valor: '98%', label: 'Satisfacción Clientes', icon: 'star' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* HEADER */}
      <header className="bg-primary text-white sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-accent-ia rounded-xl flex items-center justify-center shadow-lg shadow-accent-ia/30">
                <span className="text-white font-bold text-lg">I</span>
              </div>
              <div>
                <h1 className="font-bold text-white text-xl tracking-tight">IMEYMAT</h1>
                <p className="text-xs text-accent-ia font-semibold tracking-wider">· IA</p>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-8">
              <a href="#asistente" className="text-sm text-white/90 hover:text-white font-medium transition-colors">
                Asistente IA
              </a>
              <a href="#equipos" className="text-sm text-white/90 hover:text-white font-medium transition-colors">
                Equipamiento
              </a>
              <a href="#servicios" className="text-sm text-white/90 hover:text-white font-medium transition-colors">
                Servicios
              </a>
              <a href="#contacto" className="text-sm text-white/90 hover:text-white font-medium transition-colors">
                Contacto
              </a>
            </nav>

            <div className="flex items-center gap-3">
              <button 
                onClick={() => navigate('/login')}
                className="px-5 py-2 bg-accent-ia text-white rounded-lg text-sm font-semibold hover:bg-accent-ia/80 transition-colors flex items-center gap-2 shadow-lg shadow-accent-ia/30"
              >
                <MaterialIcon icon="login" className="text-sm" />
                Acceso Interno
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ===== ASISTENTE IA - PRIMERA SECCIÓN ===== */}
      <section id="asistente" className="relative overflow-hidden py-20" style={{ background: 'linear-gradient(135deg, #0a2463 0%, #1a3a7a 50%, #0a2463 100%)' }}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -right-20 -top-20 w-96 h-96 bg-accent-ia rounded-full blur-3xl"></div>
          <div className="absolute -left-20 -bottom-20 w-96 h-96 bg-accent-ia/50 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-accent-ia/30 rounded-xl text-accent-ia">
                <MaterialIcon icon="smart_toy" className="text-3xl" />
              </div>
              <div>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Asistente Virtual IMEYMAT · IA</h2>
                <p className="text-white/80 text-sm font-medium">
                  Resuelve tus dudas sobre tarifas, tiempos de entrega o viabilidad de muestras.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button className="px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors border border-white/10 text-left flex items-center gap-2 text-white flex-1">
                <MaterialIcon icon="chat" className="text-sm" />
                ¿Cuánto cuesta una sesión de SEM?
              </button>
              <button className="px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors border border-white/10 text-left flex items-center gap-2 text-white flex-1">
                <MaterialIcon icon="help" className="text-sm" />
                ¿Qué requisitos tiene la muestra?
              </button>
            </div>

            <div className="mt-4 flex gap-3">
              <input
                type="text"
                placeholder="Pregunta sobre tarifas o servicios..."
                className="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-accent-ia"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && alert(`Pregunta: ${searchQuery}`)}
              />
              <button 
                className="px-4 py-2 bg-accent-ia text-white rounded-lg hover:bg-accent-ia/80 transition-colors"
                onClick={() => alert(`Pregunta: ${searchQuery}`)}
              >
                <MaterialIcon icon="send" className="text-sm" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ESTADÍSTICAS */}
      <section className="py-12 bg-white border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {estadisticas.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex justify-center mb-2">
                  <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
                    <MaterialIcon icon={stat.icon} className="text-2xl" />
                  </div>
                </div>
                <p className="font-display text-3xl font-bold text-primary">{stat.valor}</p>
                <p className="text-sm text-blue-700/70 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EQUIPOS DESTACADOS */}
      <section id="equipos" className="py-16 bg-blue-50/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-primary">Nuestros Equipos</h2>
            <p className="text-blue-700/70 mt-2 font-medium">
              Tecnología de última generación para la observación y análisis de la materia a niveles atómicos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {equiposDestacados.map((equipo, index) => (
              <div key={index} className="bg-white rounded-xl border border-blue-200 overflow-hidden hover:shadow-xl transition-all group">
                <div className="h-2 bg-gradient-to-r from-blue-500 to-blue-600"></div>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
                      <MaterialIcon icon={equipo.icon} className="text-2xl" />
                    </div>
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                      {equipo.categoria}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-primary mb-2">{equipo.nombre}</h3>
                  <p className="text-sm text-blue-700/70 mb-4">{equipo.descripcion}</p>
                  <div className="flex flex-wrap gap-2">
                    {equipo.caracteristicas.map((caract, idx) => (
                      <span key={idx} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                        {caract}
                      </span>
                    ))}
                  </div>
                  <button className="mt-4 text-sm text-blue-600 font-medium hover:text-blue-800 flex items-center gap-1">
                    Ver detalles
                    <MaterialIcon icon="chevron_right" className="text-sm" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICIOS */}
      <section id="servicios" className="py-16 bg-white border-y border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-primary">Técnicas y Servicios Especializados</h2>
            <p className="text-blue-700/70 mt-2 font-medium">
              Nuestro catálogo de servicios está diseñado para cubrir las necesidades más exigentes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {servicios.map((servicio, index) => (
              <div key={index} className="bg-blue-50/50 rounded-xl border border-blue-200 p-6 hover:shadow-md transition-all hover:border-blue-400">
                <div className="p-3 bg-blue-100 rounded-xl text-blue-600 mb-4 inline-block">
                  <MaterialIcon icon={servicio.icon} className="text-2xl" />
                </div>
                <h3 className="text-xl font-bold text-primary mb-2">{servicio.titulo}</h3>
                <p className="text-sm text-blue-700/70">{servicio.descripcion}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACTO */}
      <section id="contacto" className="py-16 bg-blue-50 border-y border-blue-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-primary">Contacta con nosotros</h2>
            <p className="text-blue-700/80 mt-2 font-medium">
              ¿Tienes alguna pregunta? Estamos aquí para ayudarte.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-white rounded-xl p-6 text-center shadow-sm hover:shadow-md transition-shadow border border-blue-200">
              <div className="p-3 bg-blue-100 rounded-xl inline-block mb-4 text-blue-600">
                <MaterialIcon icon="email" className="text-2xl" />
              </div>
              <h4 className="font-medium text-primary text-lg mb-2">Email</h4>
              <p className="text-blue-800 text-body font-medium">info@imeymat.uca.es</p>
              <p className="text-blue-600/60 text-caption mt-1">Respondemos en 24h</p>
            </div>

            <div className="bg-white rounded-xl p-6 text-center shadow-sm hover:shadow-md transition-shadow border border-blue-200">
              <div className="p-3 bg-blue-100 rounded-xl inline-block mb-4 text-blue-600">
                <MaterialIcon icon="phone" className="text-2xl" />
              </div>
              <h4 className="font-medium text-primary text-lg mb-2">Teléfono</h4>
              <p className="text-blue-800 text-body font-medium">+34 956 01 2345</p>
              <p className="text-blue-600/60 text-caption mt-1">Lun-Vie 9:00 - 18:00</p>
            </div>

            <div className="bg-white rounded-xl p-6 text-center shadow-sm hover:shadow-md transition-shadow border border-blue-200">
              <div className="p-3 bg-blue-100 rounded-xl inline-block mb-4 text-blue-600">
                <MaterialIcon icon="location_on" className="text-2xl" />
              </div>
              <h4 className="font-medium text-primary text-lg mb-2">Ubicación</h4>
              <p className="text-blue-800 text-body font-medium">Campus de Puerto Real</p>
              <p className="text-blue-600/60 text-caption mt-1">Cádiz, España</p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-primary text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-accent-ia rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">I</span>
                </div>
                <div>
                  <h2 className="font-bold text-xl text-white">IMEYMAT</h2>
                  <p className="text-accent-ia text-sm">· IA</p>
                </div>
              </div>
              <p className="text-white/70 text-sm max-w-md">
                Instituto Universitario de Investigación de Microscopía Electrónica y Materiales.
                Universidad de Cádiz.
              </p>
              <div className="flex gap-4 mt-4">
                <span className="text-white/50 text-xs">© 2026 Universidad de Cádiz - IMEYMAT</span>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3 text-white">Enlaces</h4>
              <ul className="space-y-2 text-white/70 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Aviso Legal</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Política de Privacidad</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Accesibilidad</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-3 text-white">Contacto</h4>
              <ul className="space-y-2 text-white/70 text-sm">
                <li className="flex items-center gap-2">
                  <MaterialIcon icon="email" className="text-sm text-accent-ia" />
                  info@imeymat.uca.es
                </li>
                <li className="flex items-center gap-2">
                  <MaterialIcon icon="phone" className="text-sm text-accent-ia" />
                  +34 956 01 2345
                </li>
                <li className="flex items-center gap-2">
                  <MaterialIcon icon="location_on" className="text-sm text-accent-ia" />
                  Campus de Puerto Real, Cádiz
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;