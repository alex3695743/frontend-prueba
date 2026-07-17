import React from 'react';
import TimeSlot from './TimeSlot';

const CalendarGrid = ({ onSlotClick }) => {
  const days = ['Lunes 18', 'Martes 19', 'Miércoles 20', 'Jueves 21', 'Viernes 22'];
  const hours = ['09:00', '10:00', '11:00', '12:00'];
  
  const slotsData = {
    '09:00': {
      'Lunes 18': { status: 'occupied', user: 'Dr. García' },
      'Martes 19': { status: 'available' },
      'Miércoles 20': { status: 'available' },
      'Jueves 21': { status: 'occupied', user: 'Dra. Beltrán' },
      'Viernes 22': { status: 'available' },
    },
    '10:00': {
      'Lunes 18': { status: 'occupied', user: 'Dr. García' },
      'Martes 19': { status: 'selected' },
      'Miércoles 20': { status: 'available' },
      'Jueves 21': { status: 'occupied', user: 'Dra. Beltrán' },
      'Viernes 22': { status: 'available' },
    },
    '11:00': {
      'Lunes 18': { status: 'available' },
      'Martes 19': { status: 'conflict' },
      'Miércoles 20': { status: 'maintenance' },
      'Jueves 21': { status: 'available' },
      'Viernes 22': { status: 'available' },
    },
    '12:00': {
      'Lunes 18': { status: 'empty' },
      'Martes 19': { status: 'empty' },
      'Miércoles 20': { status: 'empty' },
      'Jueves 21': { status: 'empty' },
      'Viernes 22': { status: 'empty' },
    },
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-outline-variant overflow-hidden flex-1 flex flex-col">
      <div className="calendar-grid border-b border-outline-variant bg-surface-container-low font-semibold text-primary">
        <div className="p-md text-center border-r border-outline-variant">Hora</div>
        {days.map((day) => (
          <div key={day} className="p-md text-center border-r border-outline-variant last:border-r-0">
            {day}
          </div>
        ))}
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {hours.map((hour) => (
          <div key={hour} className="calendar-grid border-b border-outline-variant h-16 last:border-b-0">
            <div className="p-sm text-center border-r border-outline-variant text-small text-on-surface-variant font-medium">
              {hour}
            </div>
            {days.map((day) => (
              <TimeSlot
                key={`${hour}-${day}`}
                hour={hour}
                day={day}
                data={slotsData[hour]?.[day] || { status: 'empty' }}
                onClick={onSlotClick}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CalendarGrid;