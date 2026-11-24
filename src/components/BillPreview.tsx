import React from 'react';
import { ProjectDetails, BillingComponent, BillingSummary } from '../types';
import { padZero, formatCurrency, formatDate } from '../utils/formatters';
import { NexoraLogo } from './NexoraLogo';
import { NexoraHelixSvg } from './NexoraHelixSvg';
import { PERMANENT_LOGO_BASE64 } from '../constants/logoData';
import { ShieldCheck, Hash, Eye, Sun, Moon } from 'lucide-react';

interface BillPreviewProps {
  details: ProjectDetails;
  components: BillingComponent[];
  summary: BillingSummary;
  themeMode: 'dark' | 'light';
  onToggleTheme: (mode: 'dark' | 'light') => void;
}

export const BillPreview: React.FC<BillPreviewProps> = ({
  details,
  components,
  summary,
  themeMode,
  onToggleTheme,
}) => {
  const isDark = themeMode === 'dark';

  return (
    <div className="flex flex-col h-full">
      {/* Preview Header & Style Switcher */}
      <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3 mb-4">
        <div className="flex items-center gap-2.5">
          <Eye className="w-4 h-4 text-cyan-400" />
          <span className="font-tech text-sm sm:text-base font-bold uppercase tracking-[0.2em] text-white">
            BILLING INVOICE
          </span>
          <span className="text-[10px] font-code text-cyan-300 bg-cyan-950/70 border border-cyan-500/40 px-2 py-0.5 rounded flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            LOGO PLACED
          </span>
        </div>

        {/* Theme mode toggle for PDF design */}
        <div className="flex items-center bg-[#050813] border border-cyan-500/30 rounded-lg p-0.5 text-xs font-tech">
          <button
            type="button"
            onClick={() => onToggleTheme('dark')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-all cursor-pointer ${
              isDark
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Moon className="w-3 h-3 text-cyan-400" />
            <span className="tracking-wider uppercase">CYBER DARK</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleTheme('light')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-all cursor-pointer ${
              !isDark
                ? 'bg-slate-200 text-slate-900 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sun className="w-3 h-3 text-amber-500" />
            <span className="tracking-wider uppercase">EXECUTIVE LIGHT</span>
          </button>
        </div>
      </div>

      {/* Bill Document Container (Captured for PDF) */}
      <div className="flex-1 overflow-x-auto rounded-xl border border-cyan-500/20 shadow-2xl p-1 bg-[#010308]">
        <div
          id="nexora-bill-printable-document"
          className={`w-full min-w-[540px] max-w-[800px] mx-auto p-6 sm:p-8 md:p-10 rounded-lg transition-colors duration-200 font-sans select-none ${
            isDark
              ? 'bg-[#030713] text-slate-100 border border-cyan-500/20 shadow-[0_0_40px_rgba(0,102,255,0.12)]'
              : 'bg-white text-slate-900 border border-slate-300 shadow-xl'
          }`}
        >
          {/* Top Brand Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b pb-6 mb-6 border-cyan-500/20">
            <div className="flex items-center">
              {/* Logo & Brand Name */}
              <NexoraLogo
                size="lg"
                customLogoUrl={details.customLogoUrl}
                logoPreset={details.logoPreset}
                isLightDocument={!isDark}
              />
            </div>

            {/* Document Title Badge */}
            <div className="sm:text-right">
              <div
                className={`inline-block px-4 py-1.5 rounded border font-tech font-bold text-sm tracking-[0.25em] uppercase ${
                  isDark
                    ? 'bg-cyan-950/50 border-cyan-400/80 text-cyan-300 shadow-[0_0_12px_rgba(56,189,248,0.2)]'
                    : 'bg-blue-50 border-blue-600 text-blue-900'
                }`}
              >
                PROJECT BILL
              </div>
              <div
                className={`text-[10px] font-code mt-1 tracking-widest ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                DOC ID: NXH-{Math.abs(details.projectName.length * 37 + 1042)}
              </div>
            </div>
          </div>

          {/* Project Details Grid */}
          <div
            className={`grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-lg border mb-8 ${
              isDark
                ? 'bg-[#050b18] border-cyan-500/15'
                : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            <div>
              <span
                className={`block font-tech text-[10px] font-bold uppercase tracking-[0.2em] mb-1 ${
                  isDark ? 'text-cyan-400' : 'text-blue-700'
                }`}
              >
                CLIENT
              </span>
              <span className="font-sans font-semibold text-sm uppercase tracking-wide block truncate">
                {details.clientName || '— UNNAMED CLIENT —'}
              </span>
            </div>

            <div>
              <span
                className={`block font-tech text-[10px] font-bold uppercase tracking-[0.2em] mb-1 ${
                  isDark ? 'text-cyan-400' : 'text-blue-700'
                }`}
              >
                PROJECT
              </span>
              <span className="font-sans font-semibold text-sm uppercase tracking-wide block truncate">
                {details.projectName || '— UNNAMED PROJECT —'}
              </span>
            </div>

            <div>
              <span
                className={`block font-tech text-[10px] font-bold uppercase tracking-[0.2em] mb-1 ${
                  isDark ? 'text-cyan-400' : 'text-blue-700'
                }`}
              >
                DATE
              </span>
              <span className="font-code font-semibold text-sm tracking-wider block">
                {formatDate(details.date)}
              </span>
            </div>
          </div>

          {/* Component Billing Table */}
          <div className="mb-8">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr
                  className={`border-b font-tech text-xs uppercase tracking-wider ${
                    isDark
                      ? 'border-cyan-500/30 text-cyan-300 bg-cyan-950/20'
                      : 'border-slate-300 text-slate-700 bg-slate-100'
                  }`}
                >
                  <th className="py-2.5 px-3 w-14 text-center">S.NO</th>
                  <th className="py-2.5 px-3">COMPONENT</th>
                  <th className="py-2.5 px-3 text-right">ACTUAL PRICE</th>
                  <th className="py-2.5 px-3 text-right">DISCOUNT</th>
                  <th className="py-2.5 px-3 text-right">FINAL PRICE</th>
                </tr>
              </thead>
              <tbody
                className={`divide-y text-xs sm:text-sm ${
                  isDark ? 'divide-cyan-500/10' : 'divide-slate-200'
                }`}
              >
                {components.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500 font-tech">
                      NO COMPONENTS SPECIFIED
                    </td>
                  </tr>
                ) : (
                  components.map((comp, idx) => (
                    <tr
                      key={comp.id}
                      className={isDark ? 'hover:bg-cyan-950/10' : 'hover:bg-slate-50'}
                    >
                      <td
                        className={`py-3 px-3 text-center font-code font-semibold ${
                          isDark ? 'text-cyan-400' : 'text-blue-800'
                        }`}
                      >
                        {padZero(idx + 1)}
                      </td>
                      <td className="py-3 px-3 font-semibold uppercase tracking-wide">
                        {comp.name || `COMPONENT ${padZero(idx + 1)}`}
                      </td>
                      <td className="py-3 px-3 text-right font-code text-slate-400">
                        {formatCurrency(comp.actualPrice)}
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-code ${
                          comp.discount > 0
                            ? isDark
                              ? 'text-cyan-400'
                              : 'text-emerald-700 font-medium'
                            : isDark
                            ? 'text-slate-600'
                            : 'text-slate-400'
                        }`}
                      >
                        {comp.discount > 0 ? `-${formatCurrency(comp.discount)}` : '₹0'}
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-code font-bold ${
                          isDark ? 'text-cyan-300' : 'text-slate-900'
                        }`}
                      >
                        {formatCurrency(comp.finalPrice)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pricing Totals Section */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 pt-4 border-t border-cyan-500/20">
            {/* Tech Authentication Badge */}
            <div className="flex items-center gap-2 text-xs">
              <ShieldCheck
                className={`w-4 h-4 ${isDark ? 'text-cyan-400' : 'text-blue-600'}`}
              />
              <span
                className={`font-code text-[11px] ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                VERIFIED BY NEXORA AUTONOMOUS CORE
              </span>
            </div>

            {/* Calculations Breakdown */}
            <div
              className={`w-full sm:w-72 p-4 rounded-lg border space-y-2.5 ${
                isDark
                  ? 'bg-[#050b18] border-cyan-500/15'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-tech tracking-wider">
                <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                  OVERALL PRICE
                </span>
                <span className="font-code font-semibold">
                  {formatCurrency(summary.overallPrice)}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs font-tech tracking-wider">
                <span className={isDark ? 'text-cyan-400' : 'text-blue-700'}>
                  TOTAL DISCOUNT
                </span>
                <span
                  className={`font-code font-semibold ${
                    isDark ? 'text-cyan-400' : 'text-emerald-700'
                  }`}
                >
                  {formatCurrency(summary.totalDiscount)}
                </span>
              </div>

              {/* Visually Emphasized Final Price */}
              <div
                className={`pt-2.5 border-t flex items-center justify-between ${
                  isDark
                    ? 'border-cyan-500/25 text-white'
                    : 'border-slate-300 text-slate-900'
                }`}
              >
                <span className="font-tech text-sm font-bold tracking-[0.2em] uppercase">
                  FINAL PRICE
                </span>
                <span
                  className={`font-code text-lg sm:text-xl font-extrabold px-2.5 py-1 rounded ${
                    isDark
                      ? 'text-cyan-200 bg-cyan-950/70 border border-cyan-400/70 shadow-[0_0_15px_rgba(56,189,248,0.3)]'
                      : 'text-blue-900 bg-blue-100 border border-blue-400'
                  }`}
                >
                  {formatCurrency(summary.finalPrice)}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Branding */}
          <div className="mt-10 pt-6 border-t border-cyan-500/20 flex flex-col sm:flex-row items-center justify-between text-center sm:text-left gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 border border-cyan-500/30 bg-[#02050f] p-0.5">
                <img
                  src={details.customLogoUrl || PERMANENT_LOGO_BASE64}
                  alt="Logo"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = PERMANENT_LOGO_BASE64;
                  }}
                />
              </div>
              <div>
                <p className="font-brand font-bold text-xs tracking-[0.25em] uppercase">
                  NEXORA HELIX
                </p>
                <p
                  className={`font-tech text-[9px] tracking-[0.25em] uppercase ${
                    isDark ? 'text-cyan-400/80' : 'text-blue-700'
                  }`}
                >
                  ORCHESTRATING AUTONOMOUS INTELLIGENCE
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:items-end text-center sm:text-right">
              <span className={`text-[10px] font-code font-semibold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                WHATSAPP SENDER: +91 7200621273
              </span>
              <div
                className={`text-[9px] font-code mt-0.5 ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                CONFIDENTIAL &amp; PROPRIETARY // ZERO TAX STANDARD
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
