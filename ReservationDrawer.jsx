import React from 'react';
import MaterialIcon from '../Icons/MaterialIcon';

const ReservationDrawer = ({ isOpen, onClose }) => {
  return (
    <>
      <div
        className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-50 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />
      
      <div
        className={`fixed top-0 right-0 h-full w-[480px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-xl border-b border-outline-variant">
            <h2 className="font-display text-display text-primary">Nueva Reserva</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-surface-container-low rounded-full transition-colors"
            >
              <MaterialIcon icon="close" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-xl space-y-xl">
            <div>
              <label className="block font-h3 text-h3 text-on-surface mb-sm">
                Microscopio
              </label>
              <select className="w-full rounded-lg border-outline-variant text-body py-md px-lg focus:border-accent-ia focus:ring-1 focus:ring-accent-ia">
                <option>Tescan Vega 4</option>
                <option>JEOL JEM-2100</option>
                <option>Zeiss Crossbeam 540</option>
              </select>
            </div>
            
            <div className="grid grid-cols-2 gap-lg">
              <div>
                <label className="block font-h3 text-h3 text-on-surface mb-sm">
                  Fecha
                </label>
                <input
                  type="date"
                  className="w-full rounded-lg border-outline-variant text-body py-md px-lg focus:border-accent-ia focus:ring-1 focus:ring-accent-ia"
                  defaultValue="2024-11-19"
                />
              </div>
              <div>
                <label className="block font-h3 text-h3 text-on-surface mb-sm">
                  Hora
                </label>
                <input
                  type="time"
                  className="w-full rounded-lg border-outline-variant text-body py-md px-lg focus:border-accent-ia focus:ring-1 focus:ring-accent-ia"
                  defaultValue="10:00"
                />
              </div>
            </div>
            
            <div>
              <label className="block font-h3 text-h3 text-on-surface mb-sm">
                Duración (minutos)
              </label>
              <select className="w-full rounded-lg border-outline-variant text-body py-md px-lg focus:border-accent-ia focus:ring-1 focus:ring-accent-ia">
                <option>30</option>
                <option selected>60</option>
                <option>90</option>
                <option>120</option>
              </select>
            </div>
            
            <div>
              <label className="block font-h3 text-h3 text-on-surface mb-sm">
                Proyecto
              </label>
              <input
                type="text"
                placeholder="Código del proyecto..."
                className="w-full rounded-lg border-outline-variant text-body py-md px-lg focus:border-accent-ia focus:ring-1 focus:ring-accent-ia"
              />
            </div>
            
            <div>
              <label className="block font-h3 text-h3 text-on-surface mb-sm">
                Notas adicionales
              </label>
              <textarea
                rows="4"
                placeholder="Requisitos especiales, preparación de muestra..."
                className="w-full rounded-lg border-outline-variant text-body py-md px-lg focus:border-accent-ia focus:ring-1 focus:ring-accent-ia resize-none"
              />
            </div>
          </div>
          
          <div className="flex items-center justify-end gap-lg p-xl border-t border-outline-variant bg-surface-container-low">
            <button
              onClick={onClose}
              className="px-xl py-sm rounded-lg border border-secondary text-secondary font-h3 hover:bg-secondary-container transition-colors"
            >
              Cancelar
            </button>
            <button className="px-xl py-sm rounded-lg bg-accent-ia text-white font-h3 shadow-sm hover:opacity-90 transition-opacity flex items-center gap-sm">
              <MaterialIcon icon="save" />
              Confirmar Reserva
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReservationDrawer;