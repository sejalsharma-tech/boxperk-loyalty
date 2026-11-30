import React from 'react';

interface BrandLogoProps {
  size?: number;
  variant?: 'light' | 'dark';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 40, variant = 'light' }) => {
  const tileFill = variant === 'light' ? '#ECB22E' : '#4A154B';
  const kPrimary = variant === 'light' ? '#4A154B' : '#FFFFFF';
  const kFacet = variant === 'light' ? '#350D36' : '#E5D4E6';
  const sparkColor = variant === 'light' ? '#FFFFFF' : '#ECB22E';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 shrink-0"
      aria-label="Khulja Reward Monogram"
    >
      <rect width="48" height="48" rx="14" fill={tileFill} />
      {/* Vertical Stem of Origami K */}
      <path d="M13 11H19.5V37H13V11Z" fill={kPrimary} />
      {/* Upper Angled Lid Arm of K */}
      <path d="M19.5 23L31 11H37.5L25.5 23.5L19.5 23Z" fill={kPrimary} />
      {/* Opening Box Lid Facet */}
      <path d="M15.5 20.5L25 17.5L28 21.5L18.5 24.5L15.5 20.5Z" fill={kFacet} />
      {/* Lower Angled Base Leg of K */}
      <path d="M21 25L37 37H29.5L19.5 28.5L21 25Z" fill={kPrimary} />
      {/* Radiant 4-Point Diamond Spark ("Khulja" Surprise) */}
      <path
        d="M34.5 18L36 21.8L39.8 23.3L36 24.8L34.5 28.6L33 24.8L29.2 23.3L33 21.8L34.5 18Z"
        fill={sparkColor}
      />
    </svg>
  );
};
