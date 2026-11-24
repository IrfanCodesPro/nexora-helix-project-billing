import React from 'react';
import { NexoraLogo } from './NexoraLogo';
import { ShieldCheck, Cpu, Terminal } from 'lucide-react';

interface HeaderProps {
  customLogoUrl?: string;
  logoPreset?: 'logo-jpge' | 'logo-jpeg' | 'logo-jpg' | 'nexora-helix-logo' | 'cyber-helix' | 'techfinix-matrix' | 'custom';
}

export const Header: React.FC<HeaderProps> = ({ customLogoUrl, logoPreset }) => {
  return (
    <header className="relative w-full border-b border-cyan-500/15 bg-[#02050f]/90 backdrop-blur-xl z-20">
      {/* Top micro-banner with cyber coordinates */}
      <div className="border-b border-cyan-500/10 px-4 sm:px-8 py-1.5 flex items-center justify-between text-[10px] font-code text-cyan-400/60 uppercase tracking-widest bg-[#02040a]/60">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 -ml-3" />
            NODE: NXH-CORE-01
          </span>
          <span className="hidden sm:inline-block text-slate-700">//</span>
          <span className="hidden sm:flex items-center gap-1 text-slate-400">
            <ShieldCheck className="w-3 h-3 text-cyan-400" /> ENCRYPTION: 4096-BIT SHA
          </span>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="https://wa.me/917200621273"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Official WhatsApp Sender & Billing Support"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>WHATSAPP: +91 7200621273</span>
          </a>
          <span className="text-slate-700">//</span>
          <span className="text-cyan-300 font-semibold flex items-center gap-1">
            <Cpu className="w-3 h-3 text-blue-400" /> AUTONOMOUS ENGINE ACTIVE
          </span>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Brand Display */}
        <NexoraLogo
          size="md"
          customLogoUrl={customLogoUrl}
          logoPreset={logoPreset}
        />

        {/* Page Title & Mission */}
        <div className="flex flex-col md:items-end text-left md:text-right border-l-2 md:border-l-0 md:border-r-2 border-cyan-500/40 pl-3 md:pl-0 md:pr-4">
          <div className="flex items-center md:justify-end gap-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <h1 className="font-tech text-2xl md:text-3xl font-bold uppercase tracking-[0.2em] text-white">
              BILLING CONTROL
            </h1>
          </div>
          <p className="font-tech text-xs tracking-[0.25em] text-cyan-400/80 font-medium uppercase mt-0.5">
            GENERATE PROJECT BILLING DOCUMENTS
          </p>
        </div>
      </div>
    </header>
  );
};
