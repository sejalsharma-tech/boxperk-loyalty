import React from 'react';

interface BrandLogoProps {
  size?: number;
  variant?: 'light' | 'dark';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 40, variant = 'light' }) => {
  const bgFill = variant === 'light' ? '#ECB22E' : '#4A154B';
  const boxStroke = variant === 'light' ? '#4A154B' : '#FFFFFF';
  const starFill = variant === 'light' ? '#4A154B' : '#ECB22E';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 shrink-0"
      aria-label="Khulja Reward Logo"
    >
      <rect width="48" height="48" rx="14" fill={bgFill} />
      {/* Open Gift Box Base & Flaps */}
      <path
        d="M13 21.5L24 27L35 21.5V33.5L24 39L13 33.5V21.5Z"
        stroke={boxStroke}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M24 27V39"
        stroke={boxStroke}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Open Left & Right Box Lids */}
      <path
        d="M13 21.5L9.5 17.5L20 13L24 17.5"
        stroke={boxStroke}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M35 21.5L38.5 17.5L28 13L24 17.5"
        stroke={boxStroke}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Rising Sparkle Star ("Khulja" Surprise) */}
      <path
        d="M24 7.5L25.4 11.1L29 12.5L25.4 13.9L24 17.5L22.6 13.9L19 12.5L22.6 11.1L24 7.5Z"
        fill={starFill}
      />
      {/* Verified Checkmark Seal */}
      <circle cx="35.5" cy="34.5" r="7.5" fill="#4A154B" stroke="#FFFFFF" strokeWidth="1.8" />
      <path
        d="M32.3 34.6L34.4 36.7L38.8 32.3"
        stroke="#ECB22E"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
