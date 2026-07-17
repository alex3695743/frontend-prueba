import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MaterialIcon from '../../components/Icons/MaterialIcon';

const Calendario = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedInstrument, setSelectedInstrument] = useState('Todos');

  // Datos de ejemplo para los instrumentos
  const instrumentos = ['Todos', 'TEM Talos F200X', 'SEM Nova Nano', 'X-Ray Diffractometer', 'Tescan Vega 4'];

  // Datos de ejemplo para reservas
  const reservas = [
    { id: 1, hora: '09:00', instrumento: 'TEM Talos F200X', investigador: 'Dr. Manuel Sánchez', duracion: '2h' },
    { id: 2, hora: '10:00', instrumento: 'SEM Nova Nano', investigador: 'Dra. Elena García', duracion: '1.5h' },
    { id: 3, hora: '11:00', instrumento: 'X-Ray Diffractometer', investigador: 'Prof. Ricardo Moreno', duracion: '3h' },
    { id: 4, hora: '14:00', instrumento: 'TEM Talos F200X', investigador: 'Lucía Marín (PhD)', duracion: '2h' },
    { id: 5, hora: '15:30', instrumento: 'SEM Nova Nano', investigador: 'Dr. Manuel Sánchez', duracion: '1h' },
    { id: 6, hora: '17:00', instrumento: 'Tescan Vega 4', investigador: 'Dra. Elena García', duracion: '2h' },
  ];

  // Horas disponibles (de 8:00 a 20:00)
  const horas = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00',
    '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
  ];

  // Días de la semana para el calendario
  const diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];
  
  // Simular algunos días del mes
  const diasMes = [
    { dia: 18, disponible: true, reservas: 2 },
    { dia: 19, disponible: true, reservas: 3 },
    { dia: 20, disponible: true, reservas: 1 },
    { dia: 21, disponible: false, reservas: 0 },
    { dia: 22, disponible: true, reservas: 4 },
    { dia: 23, disponible: false, reservas: 0 },
    { dia: 24, disponible: true, reservas: 2 },
    { dia: 25, disponible: true, reservas: 3 },
    { dia: 26, disponible: false, reservas: 0 },
    { dia: 27, disponible: true, reservas: 1 },
    { dia: 28, disponible: true, reservas: 2 },
    { dia: 29, disponible: false, reservas: 0 },
    { dia: 30, disponible: true, reservas: 3 },
    { dia: 31, disponible: true, reservas: 1 },
  ];

  // Filtrar reservas por instrumento
  const reservasFiltradas = selectedInstrument === 'Todos' 
    ? reservas 
    : reservas.filter(r => r.instrumento === selectedInstrument);

  const handleReservaClick = (reserva) => {
    navigate(`/ficha-muestra/${reserva.id}`);
  };

  return (
    <div className="flex-1">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-display text-primary">Calendario de Reservas</h1>
          <p className="text-on-surface-variant mt-1">Gestiona tus sesiones y reservas de equipos</p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
          <button 
            onClick={() => navigate('/nueva-sesion')}
            className="px-4 py-2 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <MaterialIcon icon="add" className="text-sm" />
            Nueva Reserva
          </button>
        </div>
      </div>

      {/* Filtros y controles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="md:col-span-2">
          <label className="block text-small text-on-surface-variant font-medium mb-2">
            Instrumento
          </label>
          <div className="flex flex-wrap gap-2">
            {instrumentos.map((inst) => (
              <button
                key={inst}
                className={`px-4 py-2 rounded-lg text-small font-medium transition-colors ${
                  selectedInstrument === inst
                    ? 'bg-accent-ia text-white'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                }`}
                onClick={() => setSelectedInstrument(inst)}
              >
                {inst}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-small text-on-surface-variant font-medium mb-2">
            Mes
          </label>
          <div className="flex items-center gap-3">
            <button className="p-2 rounded-lg hover:bg-surface-container-low transition-colors">
              <MaterialIcon icon="chevron_left" />
            </button>
            <span className="font-medium text-primary">Junio 2024</span>
            <button className="p-2 rounded-lg hover:bg-surface-container-low transition-colors">
              <MaterialIcon icon="chevron_right" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid Principal: Calendario + Reservas */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Calendario mensual */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-outline-variant/30 p-6">
          <div className="grid grid-cols-7 gap-2 mb-2">
            {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((dia, index) => (
              <div key={index} className="text-center text-caption text-on-surface-variant font-medium py-2">
                {dia}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-2">
            {/* Espacios en blanco para el inicio del mes */}
            <div className="text-center py-2"></div>
            <div className="text-center py-2"></div>
            
            {diasMes.map((dia, index) => (
              <div 
                key={index} 
                className={`text-center py-2 rounded-lg transition-colors cursor-pointer ${
                  dia.disponible 
                    ? 'hover:bg-accent-ia/10 hover:border-accent-ia' 
                    : 'opacity-40 cursor-not-allowed'
                } ${dia.reservas > 0 ? 'bg-accent-ia/5 border border-accent-ia/20' : ''}`}
                onClick={() => dia.disponible && alert(`Seleccionaste el día ${dia.dia}`)}
              >
                <span className={`text-body font-medium ${dia.reservas > 0 ? 'text-accent-ia' : 'text-primary'}`}>
                  {dia.dia}
                </span>
                {dia.reservas > 0 && (
                  <div className="flex justify-center gap-1 mt-1">
                    {[...Array(Math.min(dia.reservas, 3))].map((_, i) => (
                      <span key={i} className="w-1.5 h-1.5 bg-accent-ia rounded-full"></span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Leyenda */}
          <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-outline-variant">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-accent-ia/20 border border-accent-ia/50 rounded"></div>
              <span className="text-caption text-on-surface-variant">Disponible</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-accent-ia/5 border border-accent-ia/20 rounded"></div>
              <span className="text-caption text-on-surface-variant">Con reservas</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gray-100 border border-gray-200 rounded"></div>
              <span className="text-caption text-on-surface-variant">No disponible</span>
            </div>
          </div>
        </div>

        {/* Lista de reservas del día */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-outline-variant/30 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-h3 text-h3 text-primary">Reservas del día</h3>
            <span className="text-caption text-on-surface-variant bg-surface-container-low px-2 py-1 rounded">
              {reservasFiltradas.length} reservas
            </span>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {reservasFiltradas.length === 0 ? (
              <div className="text-center py-8 text-on-surface-variant">
                <MaterialIcon icon="event_busy" className="text-3xl text-on-surface-variant/40 mx-auto mb-2" />
                <p className="text-small">No hay reservas para este día</p>
              </div>
            ) : (
              reservasFiltradas.map((reserva) => (
                <div 
                  key={reserva.id}
                  className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/30 hover:border-accent-ia/50 transition-all cursor-pointer hover:shadow-sm"
                  onClick={() => handleReservaClick(reserva)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-accent-ia/10 text-accent-ia rounded text-caption font-medium">
                          {reserva.hora}
                        </span>
                        <span className="text-caption text-on-surface-variant">
                          {reserva.duracion}
                        </span>
                      </div>
                      <h4 className="text-body font-medium text-primary">{reserva.instrumento}</h4>
                      <p className="text-caption text-on-surface-variant">{reserva.investigador}</p>
                    </div>
                    <MaterialIcon icon="chevron_right" className="text-on-surface-variant/40" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Vista de horas rápidas */}
      <div className="mt-6 bg-white rounded-xl border border-outline-variant/30 p-6">
        <h3 className="font-h3 text-h3 text-primary mb-4">Disponibilidad por horas</h3>
        <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
          {horas.map((hora, index) => {
            const tieneReserva = reservas.some(r => r.hora === hora);
            return (
              <div 
                key={index} 
                className={`p-2 text-center rounded-lg border transition-colors ${
                  tieneReserva 
                    ? 'border-accent-ia/30 bg-accent-ia/5 text-accent-ia' 
                    : 'border-outline-variant hover:border-accent-ia/50 hover:bg-accent-ia/5 cursor-pointer'
                }`}
                onClick={() => !tieneReserva && alert(`Hora ${hora} disponible`)}
              >
                <span className="text-small font-medium">{hora}</span>
                {tieneReserva && (
                  <div className="w-1.5 h-1.5 bg-accent-ia rounded-full mx-auto mt-1"></div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Calendario;