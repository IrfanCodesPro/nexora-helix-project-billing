import React from 'react';

interface NexoraHelixSvgProps {
  className?: string;
  isLight?: boolean;
}

/**
 * Official inline SVG asset for "nexora-helix-logo".
 * Renders the cyan & electric-blue double helix cyber core, glowing neural nodes,
 * and outer hexagonal shield with zero external network requests and 100% retina sharpness.
 */
export const NexoraHelixSvg: React.FC<NexoraHelixSvgProps> = ({
  className = 'w-full h-full',
  isLight = false,
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      className={className}
      fill="none"
    >
      <defs>
        {/* Background Radial Aura */}
        <radialGradient id="nhGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00f0ff" stopOpacity={isLight ? '0.2' : '0.4'} />
          <stop offset="60%" stopColor="#0066ff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* Outer Hexagon Gradient */}
        <linearGradient id="nhHexGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00f0ff" />
          <stop offset="50%" stopColor="#0066ff" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>

        {/* Helix Strand 1 (Cyan/White) */}
        <linearGradient id="nhHelix1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor="#00f0ff" />
          <stop offset="70%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#00f0ff" />
        </linearGradient>

        {/* Helix Strand 2 (Blue/Cyan) */}
        <linearGradient id="nhHelix2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="40%" stopColor="#2563eb" />
          <stop offset="80%" stopColor="#00f0ff" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>

        {/* Neon Glow Filter */}
        <filter id="neonBlur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" result="blur1" />
          <feGaussianBlur stdDeviation="12" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Ambient Glow */}
      <circle cx="256" cy="256" r="230" fill="url(#nhGlow)" />

      {/* Outer Tech Hexagon Shield */}
      <polygon
        points="256,36 446,146 446,366 256,476 66,366 66,146"
        stroke="url(#nhHexGrad)"
        strokeWidth="12"
        strokeDasharray="32 16"
        fill={isLight ? '#0f172a' : '#020617'}
        fillOpacity={isLight ? '0.92' : '0.88'}
        filter="url(#neonBlur)"
      />

      {/* Subtle Inner Concentric Tech Rings */}
      <circle cx="256" cy="256" r="170" stroke="#00f0ff" strokeWidth="2.5" strokeDasharray="6 8" opacity="0.45" />
      <circle cx="256" cy="256" r="140" stroke="#0066ff" strokeWidth="2" opacity="0.35" />

      {/* Intertwined Double Helix Waves */}
      {/* Strand A */}
      <path
        d="M 140 180 C 190 100, 322 100, 372 180 C 422 260, 372 340, 322 340 C 262 340, 202 260, 256 256 C 310 252, 372 340, 322 400 C 272 460, 150 400, 140 330"
        stroke="url(#nhHelix1)"
        strokeWidth="15"
        strokeLinecap="round"
        filter="url(#neonBlur)"
      />

      {/* Strand B */}
      <path
        d="M 372 332 C 322 412, 190 412, 140 332 C 90 252, 140 172, 190 172 C 250 172, 310 252, 256 256 C 202 260, 140 172, 190 112 C 240 52, 362 112, 372 182"
        stroke="url(#nhHelix2)"
        strokeWidth="11"
        strokeLinecap="round"
        opacity="0.9"
      />

      {/* Central Autonomous Neural Core */}
      <circle cx="256" cy="256" r="28" fill="#00f0ff" filter="url(#neonBlur)" />
      <circle cx="256" cy="256" r="14" fill="#ffffff" />

      {/* Orbiting Data Nodes */}
      <circle cx="256" cy="86" r="9" fill="#00f0ff" filter="url(#neonBlur)" />
      <circle cx="403" cy="171" r="8" fill="#38bdf8" />
      <circle cx="403" cy="341" r="9" fill="#00f0ff" filter="url(#neonBlur)" />
      <circle cx="256" cy="426" r="9" fill="#00f0ff" filter="url(#neonBlur)" />
      <circle cx="109" cy="341" r="8" fill="#38bdf8" />
      <circle cx="109" cy="171" r="9" fill="#00f0ff" filter="url(#neonBlur)" />
    </svg>
  );
};
