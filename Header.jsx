import React from 'react';
import MaterialIcon from '../Icons/MaterialIcon';

const Header = () => {
  return (
    <header className="flex justify-between items-center px-margin-screen h-16 w-full z-50 bg-surface border-b border-outline-variant sticky top-0">
      <div className="flex items-center gap-xl">
        <img
          alt="IMEYMAT Logo"
          className="h-10 w-auto"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDEyAgA9LzIrcpJmeSq6OAGAYN3tDh74SDJV7X0y7AdchHVk4m21aVnfE68pLg7gdphAVqzCXWloJIzeyQCW3IYKuyue9GnCHwEKnAzGBiOajonhc9kvILnUHCksxYQsKy4g9oKuSUBAAxFYqWAfaOM1yAYKmuIpc0kcSJ4EmOsW_SWdSLq4hFN5UC0LHUQMmDTBykvIT6M4M76QN8_dj-NYU2r_ID-ILdpyRKwwURYMC1_Aow_PNCuvOz7Zck8hIMgbIuAu2offAy8"
        />
        <span className="font-h1 text-h1 uppercase tracking-wider text-primary">IMEYMAT · IA</span>
        <div className="hidden md:flex gap-lg">
          <span className="text-on-surface-variant font-body">Microscopía Electrónica</span>
        </div>
      </div>
      <div className="flex items-center gap-lg">
        <button className="p-2 hover:bg-surface-container-low transition-colors rounded-full text-on-surface-variant">
          <MaterialIcon icon="notifications" />
        </button>
        <div className="h-8 w-px bg-outline-variant"></div>
        <div className="flex items-center gap-sm">
          <span className="font-h3 text-h3 text-primary">Tescan Vega 4</span>
          <MaterialIcon icon="expand_more" className="text-primary" />
        </div>
      </div>
    </header>
  );
};

export default Header;