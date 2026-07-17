import React from 'react';
import MaterialIcon from '../Icons/MaterialIcon';

const CalendarControls = () => {
  return (
    <div className="flex justify-between items-end">
      <div>
        <h1 className="font-h1 text-h1 text-primary">Calendario de Reserva</h1>
        <p className="text-on-surface-variant">Selecciona un hueco disponible para programar tu sesión de microscopía.</p>
      </div>
      <div className="flex items-center bg-white rounded-lg shadow-sm border border-outline-variant p-sm gap-md">
        <button className="p-1 hover:bg-surface-container-low rounded-md transition-colors">
          <MaterialIcon icon="chevron_left" />
        </button>
        <span className="font-h3 text-h3 text-primary px-xl">18 - 22 Noviembre 2024</span>
        <button className="p-1 hover:bg-surface-container-low rounded-md transition-colors">
          <MaterialIcon icon="chevron_right" />
        </button>
      </div>
    </div>
  );
};

export default CalendarControls;