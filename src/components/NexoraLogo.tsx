import React from 'react';
import { NexoraHelixSvg } from './NexoraHelixSvg';
import { PERMANENT_LOGO_BASE64 } from '../constants/logoData';

interface NexoraLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  customLogoUrl?: string;
  logoPreset?: 'logo-jpge' | 'logo-jpeg' | 'logo-jpg' | 'nexora-helix-logo' | 'cyber-helix' | 'techfinix-matrix' | 'custom';
  isLightDocument?: boolean;
}

export const NexoraLogo: React.FC<NexoraLogoProps> = ({
  className = '',
  size = 'md',
  showSubtitle = true,
  customLogoUrl,
  logoPreset = 'logo-jpge',
  isLightDocument = false,
}) => {
  const [imageError, setImageError] = React.useState(false);

  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16 sm:w-20 sm:h-20',
    xl: 'w-24 h-24 sm:w-28 sm:h-28',
  };

  const titleSizes = {
    sm: 'text-base',
    md: 'text-xl tracking-[0.25em]',
    lg: 'text-2xl md:text-3xl tracking-[0.3em]',
    xl: 'text-3xl md:text-4xl tracking-[0.32em]',
  };

  const subtitleSizes = {
    sm: 'text-[9px] tracking-[0.2em]',
    md: 'text-[11px] tracking-[0.28em]',
    lg: 'text-xs tracking-[0.35em]',
    xl: 'text-sm tracking-[0.38em]',
  };

  // Determine active logo preset (prioritize permanent logo-jpge/logo-jpeg/logo-jpg or customLogoUrl)
  const isImageLogo = (logoPreset === 'logo-jpge' || logoPreset === 'logo-jpeg' || logoPreset === 'logo-jpg' || !logoPreset) && !imageError;
  const isCustom = logoPreset === 'custom' && customLogoUrl && !imageError;
  const isTechfinix = logoPreset === 'techfinix-matrix';
  const isNexoraHelix = logoPreset === 'nexora-helix-logo';

  // Use PERMANENT_LOGO_BASE64 for 100% reliable rendering in both DOM and PDF html2canvas capture
  const imageSrc = customLogoUrl || PERMANENT_LOGO_BASE64;

  return (
    <div className={`flex items-center gap-3.5 ${className}`}>
      {/* Emblem / Image Container */}
      <div className={`relative flex items-center justify-center ${iconSizes[size]} shrink-0`}>
        {isImageLogo || isCustom ? (
          <div className="relative w-full h-full flex items-center justify-center rounded-xl overflow-hidden border border-cyan-500/40 bg-[#030713]/90 p-1 shadow-[0_0_16px_rgba(0,240,255,0.3)]">
            <img
              src={imageSrc}
              alt="Website Logo"
              className="w-full h-full object-contain"
              crossOrigin="anonymous"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
            />
          </div>
        ) : isTechfinix ? (
          /* Techfinix Neon Green Orbital Matrix Logo */
          <div className="relative w-full h-full flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-emerald-500/25 blur-md" />
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full relative z-10 drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="50" cy="50" r="44" stroke="#10b981" strokeWidth="2" strokeDasharray="6 4" opacity="0.6" />
              <circle cx="50" cy="50" r="34" stroke="#34d399" strokeWidth="3" />
              <circle cx="50" cy="50" r="22" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="50" cy="50" r="10" fill="#10b981" className="animate-pulse" />
              {/* Radiating Satellite Nodes */}
              <circle cx="50" cy="6" r="3.5" fill="#6ee7b7" />
              <circle cx="81" cy="19" r="3" fill="#34d399" />
              <circle cx="94" cy="50" r="3.5" fill="#10b981" />
              <circle cx="81" cy="81" r="3" fill="#34d399" />
              <circle cx="50" cy="94" r="3.5" fill="#6ee7b7" />
              <circle cx="19" cy="81" r="3" fill="#34d399" />
              <circle cx="6" cy="50" r="3.5" fill="#10b981" />
              <circle cx="19" cy="19" r="3" fill="#34d399" />
              <path d="M 30 50 A 20 20 0 0 1 70 50" stroke="#a7f3d0" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
        ) : isNexoraHelix ? (
          /* Official Nexora Helix Logo Vector */
          <div className="relative w-full h-full flex items-center justify-center filter drop-shadow-[0_0_14px_rgba(0,240,255,0.4)]">
            <NexoraHelixSvg isLight={isLightDocument} />
          </div>
        ) : (
          /* Signature Cyber Helix Alternate */
          <>
            <div className="absolute inset-0 rounded-xl bg-cyan-500/20 blur-md" />
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full relative z-10 drop-shadow-[0_0_8px_rgba(56,189,248,0.7)]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <polygon
                points="50,4 90,26 90,74 50,96 10,74 10,26"
                stroke="url(#blueGradient)"
                strokeWidth="2.5"
                strokeDasharray="8 4"
                fill="#050a18"
                fillOpacity="0.8"
              />
              <path
                d="M 24 35 C 36 20, 64 20, 76 35 C 88 50, 76 65, 64 65 C 50 65, 36 50, 50 50 C 64 50, 76 65, 64 80 C 52 95, 24 80, 24 65"
                stroke="url(#cyanGlow)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M 76 65 C 64 80, 36 80, 24 65 C 12 50, 24 35, 36 35 C 50 35, 64 50, 50 50 C 36 50, 24 35, 36 20 C 48 5, 76 20, 76 35"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeOpacity="0.7"
              />
              <circle cx="50" cy="50" r="5" fill="#00f0ff" className="animate-pulse" />
              <circle cx="50" cy="50" r="10" stroke="#38bdf8" strokeWidth="1" strokeOpacity="0.5" />
              <defs>
                <linearGradient id="blueGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0066ff" />
                  <stop offset="50%" stopColor="#00f0ff" />
                  <stop offset="100%" stopColor="#0284c7" />
                </linearGradient>
                <linearGradient id="cyanGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#ffffff" />
                </linearGradient>
              </defs>
            </svg>
          </>
        )}
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col select-none">
        <span
          className={`font-brand font-extrabold uppercase leading-tight ${titleSizes[size]} ${
            isLightDocument ? 'text-slate-900' : 'text-white'
          }`}
        >
          NEXORA{' '}
          <span
            className={
              isTechfinix
                ? 'text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300'
                : 'text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500'
            }
          >
            HELIX
          </span>
        </span>
        {showSubtitle && (
          <span
            className={`font-tech uppercase font-semibold mt-0.5 ${subtitleSizes[size]} ${
              isLightDocument
                ? isTechfinix
                  ? 'text-emerald-700'
                  : 'text-blue-700'
                : isTechfinix
                ? 'text-emerald-400/90'
                : 'text-cyan-400/80'
            }`}
          >
            ORCHESTRATING AUTONOMOUS INTELLIGENCE
          </span>
        )}
      </div>
    </div>
  );
};
