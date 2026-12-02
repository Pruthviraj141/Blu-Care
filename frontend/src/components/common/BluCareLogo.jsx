// src/components/common/BluCareLogo.jsx
import React from 'react';

/**
 * Custom Medical Emblem for BluCare+
 * Clean geometric medical cross + subtle heartbeat pulse line (non-AI-slop, healthcare-grade)
 */
const BluCareLogo = ({ size = 32, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="BluCare+ Logo"
    >
      <defs>
        <linearGradient id="blucareGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1294A0" />
          <stop offset="100%" stopColor="#0B666F" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="11" fill="url(#blucareGrad)" />
      <rect
        x="2.5"
        y="2.5"
        width="35"
        height="35"
        rx="10.5"
        stroke="white"
        strokeOpacity="0.18"
      />
      {/* Clean Medical Cross */}
      <path
        d="M17.5 11.5C17.5 10.6716 18.1716 10 19 10H21C21.8284 10 22.5 10.6716 22.5 11.5V17.5H28.5C29.3284 17.5 30 18.1716 30 19V21C30 21.8284 29.3284 22.5 28.5 22.5H22.5V28.5C22.5 29.3284 21.8284 30 21 30H19C18.1716 30 17.5 29.3284 17.5 28.5V22.5H11.5C10.6716 22.5 10 21.8284 10 21V19C10 18.1716 10.6716 17.5 11.5 17.5H17.5V11.5Z"
        fill="white"
        fillOpacity="0.95"
      />
      {/* Subtle Clinical Pulse Accent */}
      <path
        d="M13 20H16.5L18.2 16.8L20.5 23.2L22.6 18.5L24 20H27"
        stroke="#0B666F"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default BluCareLogo;
