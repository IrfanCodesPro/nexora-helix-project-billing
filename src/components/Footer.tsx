import React from 'react';
import { NexoraLogo } from './NexoraLogo';
import { Shield, Sparkles, Terminal } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-cyan-500/15 bg-[#02040a] py-8 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Brand & Subtitle */}
        <NexoraLogo size="sm" />

        {/* Autonomous Intelligence System Marker */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] font-code text-slate-400">
          <span className="flex items-center gap-1.5 text-cyan-400">
            <Sparkles className="w-3.5 h-3.5" /> SECURE BILLING ENGINE
          </span>
          <span className="text-slate-800">//</span>
          <span className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-blue-400" /> CLIENT CONFIDENTIALITY GUARANTEED
          </span>
          <span className="text-slate-800">//</span>
          <a
            href="https://wa.me/917200621273"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <span>WHATSAPP: +91 7200621273</span>
          </a>
          <span className="text-slate-800">//</span>
          <span className="flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-cyan-400" /> ZERO TAX / ZERO GST STANDARD
          </span>
        </div>

        {/* Copyright notice */}
        <div className="text-[11px] font-tech tracking-[0.2em] text-slate-400 uppercase text-center md:text-right">
          © {new Date().getFullYear()} NEXORA HELIX. ALL RIGHTS RESERVED.
        </div>
      </div>
    </footer>
  );
};
