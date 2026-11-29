import React from 'react';

interface BrandLogoProps {
  size?: number;
  variant?: 'light' | 'dark';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 38, variant = 'light' }) => {
  const bgFill = variant === 'light' ? '#ECB22E' : '#4A154B';
  const strokePrimary = variant === 'light' ? '#4A154B' : '#FFFFFF';
  const accentCheck = variant === 'light' ? '#FFFFFF' : '#ECB22E';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 shrink-0"
      aria-label="BoxPerk Brand Logo"
    >
      <rect width="48" height="48" rx="14" fill={bgFill} />
      {/* Isometric Factory Box */}
      <path
        d="M24 11L36 17.5V30.5L24 37L12 30.5V17.5L24 11Z"
        stroke={strokePrimary}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M12 17.5L24 24L36 17.5"
        stroke={strokePrimary}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M24 24V37"
        stroke={strokePrimary}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Verified Seal Checkmark Badge */}
      <circle cx="34.5" cy="33.5" r="7.5" fill="#4A154B" stroke="#FFFFFF" strokeWidth="1.8" />
      <path
        d="M31.2 33.6L33.4 35.8L38 31.2"
        stroke={accentCheck}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
