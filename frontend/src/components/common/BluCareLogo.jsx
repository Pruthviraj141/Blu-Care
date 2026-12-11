// src/components/common/BluCareLogo.jsx
import React from 'react';

/**
 * Animated Glowing Möbius "B" Emblem for BluCare+
 */
const BluCareLogo = ({ size = 32, className = '' }) => {
  return (
    <img
      src="/blucare-logo.gif"
      alt="BluCare+ Logo"
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        filter: 'drop-shadow(0 0 8px rgba(14, 165, 233, 0.32))',
      }}
      className={`object-contain select-none ${className}`}
    />
  );
};

export default BluCareLogo;
