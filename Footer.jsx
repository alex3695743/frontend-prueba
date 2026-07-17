import React from 'react';

const Footer = () => {
  return (
    <footer className="w-full py-lg px-margin-screen flex justify-end items-center mt-auto bg-primary dark:bg-primary-container text-on-primary">
      <div className="flex gap-xl text-small font-small">
        <a 
          href="#" 
          className="text-on-primary-container opacity-80 hover:opacity-100 underline transition-opacity"
        >
          Contacto
        </a>
        <a 
          href="#" 
          className="text-on-primary-container opacity-80 hover:opacity-100 underline transition-opacity"
        >
          Aviso Legal
        </a>
        <a 
          href="#" 
          className="text-on-primary-container opacity-80 hover:opacity-100 underline transition-opacity"
        >
          Redes Sociales
        </a>
      </div>
    </footer>
  );
};

export default Footer;