import React from 'react';

const MaterialIcon = ({ icon, className = '' }) => {
  return (
    <span className={`material-symbols-outlined ${className}`}>
      {icon}
    </span>
  );
};

export default MaterialIcon;