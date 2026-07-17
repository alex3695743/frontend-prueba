import React from 'react';
import { useNavigate } from 'react-router-dom';
import MaterialIcon from '../../components/Icons/MaterialIcon';

const Dashboard = () => {
  const navigate = useNavigate();

  // Datos de ejemplo para las estadísticas
  const stats = [
    {
      title: 'Tasa de ocupación',
      value: '78%',
      change: '+5%',
      changeType: 'positive',
      icon: 'assessment',
      color: 'bg-accent-ia/10 text-accent-ia',
    },
    {
      title: 'Reservas activas',
      value: '24',
      subtitle: '8 pendientes',
      icon: 'event',
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Usuarios hoy',
      value: '12',
      icon: 'people',
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Horas de uso',
      value: '142h',
      subtitle: 'Esta semana',
      icon: 'bar_chart',
      color: 'bg-amber-100 text-amber-600',
    },
  ];

  // Datos de ejemplo para las reservas
  const reservas = [
    {
      id: 1,
      investigador: 'Dr. Manuel Sánchez',
      instrumento: 'TEM Talos F200X',
      fecha: 'Hoy, 16:00 - 18:30',
      codigo: 'UCA-0294-F',
    },
    {
      id: 2,
      investigador: 'Dra. Elena García',
      instrumento: 'SEM Nova Nano',
      fecha: 'Mañana, 09:00 - 12:00',
      codigo: 'FEDER-IMEY-01',
    },
    {
      id: 3,
      investigador: 'Prof. Ricardo Moreno',
      instrumento: 'X-Ray Diffractometer',
      fecha: '14 Abr, 10:00 - 14:00',
      codigo: 'PRIV-TECH-88',
    },
    {
      id: 4,
      investigador: 'Lucía Marín (PhD)',
      instrumento: 'TEM Talos F200X',
      fecha: '15 Abr, 15:30 - 17:30',
      codigo: 'UCA-0294-F',
    },
  ];

  // Datos para el gráfico de uso
  const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
  const horas = [120, 135, 110, 145, 160, 142];
  const maxHora = Math.max(...horas);

  return (
    <div className="flex-1">
      {/* Título con acciones */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-display text-primary">Panel de Control</h1>
          <p className="text-on-surface-variant mt-1">Estado actual de las instalaciones del instituto</p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
          <button className="px-4 py-2 border border-outline-variant rounded-lg text-small font-medium text-on-surface-variant hover:bg-surface-container-low transition-colors flex items-center gap-2">
            <MaterialIcon icon="download" className="text-sm" />
            Exportar
          </button>
          <button className="px-4 py-2 bg-accent-ia text-white rounded-lg text-small font-medium hover:opacity-90 transition-opacity flex items-center gap-2">
            <MaterialIcon icon="refresh" className="text-sm" />
            Actualizar
          </button>
        </div>
      </div>

      {/* Estadísticas - Grid de 4 tarjetas estilo Stitch */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, index) => (
          <div 
            key={index} 
            className="bg-white rounded-xl p-6 border border-outline-variant/30 hover:shadow-md transition-shadow group"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-small text-on-surface-variant font-medium">{stat.title}</p>
                <p className="font-display text-display text-primary mt-1">{stat.value}</p>
                {stat.change && (
                  <p className={`text-small font-medium mt-1 ${stat.changeType === 'positive' ? 'text-success' : 'text-error'}`}>
                    {stat.change}
                  </p>
                )}
                {stat.subtitle && (
                  <p className="text-caption text-on-surface-variant">{stat.subtitle}</p>
                )}
              </div>
              <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                <MaterialIcon icon={stat.icon} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Gráfico y Tabla - Grid de 2 columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gráfico de uso */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-outline-variant/30 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-h3 text-h3 text-primary">Uso por mes</h3>
            <span className="text-caption text-on-surface-variant bg-surface-container-low px-2 py-1 rounded">2024</span>
          </div>
          <div className="flex items-end justify-between h-44 gap-2">
            {meses.map((mes, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-1">
                <div 
                  className="w-full bg-accent-ia/80 rounded-sm transition-all hover:bg-accent-ia" 
                  style={{ 
                    height: `${(horas[index] / maxHora) * 100}%`,
                    minHeight: '12px'
                  }}
                />
                <span className="text-caption text-on-surface-variant">{mes}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-outline-variant">
            <div>
              <p className="text-caption text-on-surface-variant">Total</p>
              <p className="font-h3 text-h3 text-primary">812h</p>
            </div>
            <div>
              <p className="text-caption text-on-surface-variant">Promedio</p>
              <p className="font-h3 text-h3 text-primary">135h</p>
            </div>
            <div>
              <p className="text-caption text-on-surface-variant">Incremento</p>
              <p className="font-h3 text-h3 text-success">+8.2%</p>
            </div>
          </div>
        </div>

        {/* Tabla de reservas - CON NAVEGACIÓN CORREGIDA */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-outline-variant/30 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-h3 text-h3 text-primary">Próximas Reservas</h3>
            <div className="flex items-center gap-3">
              <span className="text-caption text-on-surface-variant">4 reservas</span>
              <button className="text-small text-accent-ia hover:underline font-medium">
                Ver todas
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-outline-variant">
                  <th className="text-left text-caption text-on-surface-variant font-medium py-2 px-3">Investigador</th>
                  <th className="text-left text-caption text-on-surface-variant font-medium py-2 px-3">Instrumento</th>
                  <th className="text-left text-caption text-on-surface-variant font-medium py-2 px-3">Fecha</th>
                  <th className="text-left text-caption text-on-surface-variant font-medium py-2 px-3">Código</th>
                  <th className="text-right text-caption text-on-surface-variant font-medium py-2 px-3"></th>
                </tr>
              </thead>
              <tbody>
                {reservas.map((reserva) => (
                  <tr 
                    key={reserva.id} 
                    className="border-b border-outline-variant/50 hover:bg-surface-container-low transition-colors cursor-pointer"
                    onClick={() => navigate(`/ficha-muestra/${reserva.id}`)}
                  >
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-small">
                          {reserva.investigador.charAt(0)}
                        </div>
                        <span className="text-body text-on-surface">{reserva.investigador}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-body text-on-surface">{reserva.instrumento}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-body text-on-surface">{reserva.fecha}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-small font-mono bg-surface-container-high px-2 py-1 rounded">
                        {reserva.codigo}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button 
                        className="p-1 rounded-full hover:bg-surface-container-low transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/ficha-muestra/${reserva.id}`);
                        }}
                      >
                        <MaterialIcon icon="chevron_right" className="text-on-surface-variant" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Alerta de IA - estilo más integrado */}
      <div className="mt-6 bg-gradient-to-r from-primary to-primary/90 text-white rounded-xl p-6 relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-32 h-32 bg-accent-ia/20 rounded-full blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-accent-ia/30 rounded-xl flex-shrink-0">
              <MaterialIcon icon="auto_awesome" className="text-accent-ia" />
            </div>
            <div>
              <h4 className="font-h3 text-h3">Optimización IA activa</h4>
              <p className="text-on-primary-container/80 text-body mt-1">
                He detectado un posible solapamiento en la sala TEM para el viernes. ¿Deseas reorganizar las colas?
              </p>
            </div>
          </div>
          <div className="flex gap-3 flex-shrink-0">
            <button className="px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors text-white font-medium border border-white/10">
              Consultar Asistente
            </button>
            <button className="px-4 py-2 bg-accent-ia rounded-lg hover:opacity-90 transition-opacity text-white font-medium">
              Ignorar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;