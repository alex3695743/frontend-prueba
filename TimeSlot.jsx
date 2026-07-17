import React from 'react';
import MaterialIcon from '../Icons/MaterialIcon';

const TimeSlot = ({ hour, day, data, onClick }) => {
  const statusConfig = {
    available: {
      className: 'bg-accent-ia bg-opacity-10 hover:bg-opacity-20 border border-dashed border-accent-ia',
      icon: 'add',
      text: '',
      clickable: true,
    },
    occupied: {
      className: 'bg-surface-variant',
      icon: '',
      text: 'OCUPADO',
      user: data.user,
      clickable: false,
    },
    selected: {
      className: 'border-2 border-accent-ia bg-accent-ia bg-opacity-20',
      icon: '',
      text: 'SELECCIONADO',
      clickable: false,
    },
    conflict: {
      className: 'border-2 border-error bg-error bg-opacity-10 slot-conflict',
      icon: 'warning',
      text: 'CONFLICTO',
      clickable: false,
    },
    maintenance: {
      className: 'bg-surface-variant',
      icon: '',
      text: 'MANTENIMIENTO',
      clickable: false,
    },
    empty: {
      className: '',
      icon: '',
      text: '',
      clickable: false,
    },
  };

  const config = statusConfig[data.status] || statusConfig.empty;

  const handleClick = () => {
    if (config.clickable && onClick) {
      onClick({ hour, day });
    }
  };

  return (
    <div className="relative bg-bg-alt border-r border-outline-variant last:border-r-0 p-1">
      {data.status === 'empty' ? (
        <div className="h-full w-full" />
      ) : (
        <button
          onClick={handleClick}
          className={`h-full w-full rounded flex flex-col justify-center items-center p-sm text-[10px] text-text-muted transition-all ${config.className} ${
            config.clickable ? 'cursor-pointer' : 'cursor-default'
          }`}
          disabled={!config.clickable}
        >
          {config.icon && (
            <MaterialIcon icon={config.icon} className="text-xs" />
          )}
          {config.text && (
            <span className="font-bold">{config.text}</span>
          )}
          {config.user && (
            <span className="">{config.user}</span>
          )}
        </button>
      )}
    </div>
  );
};

export default TimeSlot;