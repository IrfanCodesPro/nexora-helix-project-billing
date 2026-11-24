import React, { useRef, useState } from 'react';
import { Image, Upload, Trash2, CheckCircle2, Sparkles, ShieldCheck } from 'lucide-react';
import { ProjectDetails } from '../types';
import { NexoraHelixSvg } from './NexoraHelixSvg';

interface LogoManagerProps {
  details: ProjectDetails;
  onChange: (details: ProjectDetails) => void;
  className?: string;
}

export const LogoManager: React.FC<LogoManagerProps> = ({
  details,
  onChange,
  className = '',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFile = (file: File) => {
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (PNG, JPG, SVG, WebP).');
      return;
    }

    // Limit to 5MB
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size should be less than 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        onChange({
          ...details,
          customLogoUrl: dataUrl,
          logoFileName: file.name,
          logoPreset: 'custom',
        });
        try {
          localStorage.setItem('nexora_custom_logo', dataUrl);
          localStorage.setItem('nexora_logo_name', file.name);
          localStorage.setItem('nexora_logo_preset', 'custom');

          // Also save to server disk as nexora-helix-logo
          fetch('/api/save-logo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dataUrl, filename: file.name }),
          }).catch((e) => console.error('Failed to sync logo to server:', e));
        } catch {
          // Ignore localStorage quota errors
        }
      }
    };
    reader.onerror = () => {
      setUploadError('Failed to read image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleSelectPreset = (preset: 'logo-jpge' | 'logo-jpeg' | 'logo-jpg' | 'nexora-helix-logo' | 'cyber-helix' | 'techfinix-matrix' | 'custom') => {
    let fileName = details.logoFileName;
    let customUrl = details.customLogoUrl;
    if (preset === 'logo-jpge') {
      fileName = 'logo.jpge';
      customUrl = '/logo.jpge';
    } else if (preset === 'logo-jpeg') {
      fileName = 'logo.jpeg';
      customUrl = '/logo.jpeg';
    } else if (preset === 'logo-jpg') {
      fileName = 'logo.jpg';
      customUrl = '/logo.jpg';
    } else if (preset === 'nexora-helix-logo') {
      fileName = 'nexora-helix-logo.svg';
      customUrl = '/nexora-helix-logo.svg';
    }
    onChange({
      ...details,
      logoPreset: preset,
      customLogoUrl: customUrl,
      logoFileName: fileName,
    });
    try {
      localStorage.setItem('nexora_logo_preset', preset);
      if (customUrl) localStorage.setItem('nexora_custom_logo', customUrl);
      if (fileName) localStorage.setItem('nexora_logo_name', fileName);
    } catch {
      // Ignore
    }
  };

  const handleClearCustomLogo = () => {
    onChange({
      ...details,
      customLogoUrl: '/logo.jpge',
      logoFileName: 'logo.jpge',
      logoPreset: 'logo-jpge',
    });
    try {
      localStorage.removeItem('nexora_custom_logo');
      localStorage.removeItem('nexora_logo_name');
      localStorage.setItem('nexora_logo_preset', 'logo-jpge');
    } catch {
      // Ignore
    }
  };

  const activePreset = details.logoPreset || 'logo-jpge';

  return (
    <div className={`relative rounded-xl border border-cyan-500/20 bg-[#050b18]/90 p-5 shadow-2xl backdrop-blur-md ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyan-500/15 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
            <Image className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div>
            <h3 className="font-tech text-base font-bold uppercase tracking-[0.2em] text-white">
              BRAND LOGO &amp; IDENTITY
            </h3>
            <p className="font-tech text-[10px] text-cyan-400/80 tracking-wider">
              SELECT PRESET OR UPLOAD YOUR COMPANY LOGO
            </p>
          </div>
        </div>

        {details.customLogoUrl && (
          <button
            type="button"
            onClick={handleClearCustomLogo}
            className="flex items-center gap-1 text-[11px] font-tech text-red-400 hover:text-red-300 transition-colors cursor-pointer"
            title="Reset to default logo"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>RESET LOGO</span>
          </button>
        )}
      </div>

      {/* Active File Banner */}
      <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#02050f] border border-cyan-500/25 mb-4 text-xs font-code">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-slate-400">ACTIVE LOGO ASSET:</span>
          <span className="text-cyan-300 font-bold tracking-wider">
            {details.logoFileName || (activePreset === 'nexora-helix-logo' ? 'nexora-helix-logo.svg' : activePreset)}
          </span>
        </div>
        <span className="text-[10px] text-cyan-400/70 uppercase tracking-widest bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30">
          SYNCED TO PDF
        </span>
      </div>

      {/* Preset Badges Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {/* Preset 1: logo.jpge (Permanent billing system logo) */}
        <button
          type="button"
          onClick={() => handleSelectPreset('logo-jpge')}
          className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all cursor-pointer ${
            activePreset === 'logo-jpge' || activePreset === 'logo-jpeg' || activePreset === 'logo-jpg'
              ? 'bg-cyan-950/50 border-cyan-400 text-white shadow-[0_0_14px_rgba(0,240,255,0.25)]'
              : 'bg-[#02050f] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
          }`}
        >
          <div className="w-7 h-7 rounded bg-[#030816] border border-cyan-500/40 flex items-center justify-center shrink-0 p-0.5 overflow-hidden">
            <img src="/logo.jpge" onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/logo.jpeg'; }} alt="logo.jpge" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-tech font-bold uppercase tracking-wider text-inherit truncate">
              PERMANENT LOGO
            </p>
            <p className="text-[9px] font-code text-cyan-400/80 truncate">logo.jpge</p>
          </div>
          {(activePreset === 'logo-jpge' || activePreset === 'logo-jpeg' || activePreset === 'logo-jpg') && (
            <CheckCircle2 className="w-3 h-3 text-cyan-400 shrink-0" />
          )}
        </button>

        {/* Preset 2: nexora-helix-logo (Vector Emblem) */}
        <button
          type="button"
          onClick={() => handleSelectPreset('nexora-helix-logo')}
          className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all cursor-pointer ${
            activePreset === 'nexora-helix-logo'
              ? 'bg-cyan-950/50 border-cyan-400 text-white shadow-[0_0_14px_rgba(0,240,255,0.25)]'
              : 'bg-[#02050f] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
          }`}
        >
          <div className="w-7 h-7 rounded bg-[#030816] border border-cyan-500/40 flex items-center justify-center shrink-0 p-0.5 overflow-hidden">
            <NexoraHelixSvg />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-tech font-bold uppercase tracking-wider text-inherit truncate">
              VECTOR SVG
            </p>
            <p className="text-[9px] font-code text-cyan-400/80 truncate">nexora-helix</p>
          </div>
          {activePreset === 'nexora-helix-logo' && (
            <CheckCircle2 className="w-3 h-3 text-cyan-400 shrink-0" />
          )}
        </button>

        {/* Preset 3: Cyber Helix */}
        <button
          type="button"
          onClick={() => handleSelectPreset('cyber-helix')}
          className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all cursor-pointer ${
            activePreset === 'cyber-helix'
              ? 'bg-cyan-950/50 border-cyan-400 text-white shadow-[0_0_14px_rgba(0,240,255,0.25)]'
              : 'bg-[#02050f] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
          }`}
        >
          <div className="w-7 h-7 rounded bg-[#050a18] border border-cyan-500/40 flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-tech font-bold uppercase tracking-wider text-inherit truncate">
              CYBER HELIX
            </p>
            <p className="text-[9px] font-code text-cyan-400/80 truncate">Neon Core</p>
          </div>
          {activePreset === 'cyber-helix' && (
            <CheckCircle2 className="w-3 h-3 text-cyan-400 shrink-0" />
          )}
        </button>

        {/* Preset 4: Custom Uploaded */}
        <button
          type="button"
          onClick={() => {
            if (details.customLogoUrl) {
              handleSelectPreset('custom');
            } else {
              fileInputRef.current?.click();
            }
          }}
          className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all cursor-pointer ${
            activePreset === 'custom' && details.customLogoUrl
              ? 'bg-blue-950/50 border-blue-400 text-white shadow-[0_0_14px_rgba(59,130,246,0.25)]'
              : 'bg-[#02050f] border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
          }`}
        >
          <div className="w-7 h-7 rounded bg-[#040816] border border-blue-500/40 flex items-center justify-center shrink-0 overflow-hidden">
            {details.customLogoUrl ? (
              <img
                src={details.customLogoUrl}
                alt="Custom"
                className="w-full h-full object-contain"
              />
            ) : (
              <Upload className="w-3.5 h-3.5 text-blue-400" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-tech font-bold uppercase tracking-wider text-inherit truncate">
              {details.customLogoUrl ? 'CUSTOM' : 'UPLOAD'}
            </p>
            <p className="text-[9px] font-code text-blue-400/80 truncate">
              {details.logoFileName ? details.logoFileName.slice(0, 10) : 'PNG/SVG/JPG'}
            </p>
          </div>
          {activePreset === 'custom' && details.customLogoUrl && (
            <CheckCircle2 className="w-3 h-3 text-blue-400 shrink-0" />
          )}
        </button>
      </div>

      {/* Drag & Drop File Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all cursor-pointer ${
          isDragging
            ? 'border-cyan-400 bg-cyan-500/10 shadow-[0_0_20px_rgba(0,240,255,0.2)]'
            : 'border-cyan-500/25 bg-[#02050f] hover:border-cyan-400/60 hover:bg-[#030919]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFile(e.target.files[0]);
            }
          }}
        />

        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#061026] border border-cyan-500/30 flex items-center justify-center shrink-0 shadow-inner">
            {details.customLogoUrl ? (
              <img
                src={details.customLogoUrl}
                alt="Uploaded Logo Preview"
                className="w-9 h-9 object-contain"
              />
            ) : (
              <Upload className="w-5 h-5 text-cyan-400" />
            )}
          </div>
          <div>
            <p className="text-xs sm:text-sm font-tech font-bold uppercase tracking-wider text-slate-100">
              {details.customLogoUrl ? 'CHANGE YOUR UPLOADED LOGO' : 'UPLOAD YOUR LOGO FILE'}
            </p>
            <p className="text-[11px] font-code text-slate-400 mt-0.5">
              Drag &amp; drop or click to browse (PNG, SVG, JPG, WebP)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-lg text-xs font-tech font-bold uppercase tracking-widest bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/25 transition-all">
            {details.customLogoUrl ? 'REPLACE' : 'BROWSE IMAGE'}
          </span>
        </div>
      </div>

      {uploadError && (
        <p className="mt-2 text-xs font-code text-red-400 bg-red-950/30 border border-red-500/30 rounded p-2">
          {uploadError}
        </p>
      )}

      {/* Placement Status Confirmation */}
      <div className="mt-3.5 pt-3 border-t border-cyan-500/15 flex flex-wrap items-center justify-between gap-2 text-[11px] font-code">
        <div className="flex items-center gap-1.5 text-emerald-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>LOGO PLACEMENT: ACTIVE</span>
        </div>
        <div className="flex items-center gap-3 text-slate-400">
          <span className="flex items-center gap-1 text-cyan-300">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" /> On Dashboard
          </span>
          <span className="flex items-center gap-1 text-cyan-300">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" /> On Billing Document
          </span>
          <span className="flex items-center gap-1 text-cyan-300">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" /> In PDF Export
          </span>
        </div>
      </div>
    </div>
  );
};
