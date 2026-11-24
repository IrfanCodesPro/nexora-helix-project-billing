import React from 'react';
import { BillingSummary } from '../types';
import { formatCurrency } from '../utils/formatters';
import { Calculator, ArrowDownRight, Zap } from 'lucide-react';

interface BillTotalsProps {
  summary: BillingSummary;
}

export const BillTotals: React.FC<BillTotalsProps> = ({ summary }) => {
  return (
    <div className="relative rounded-xl border border-cyan-500/20 bg-[#050b18]/95 p-5 sm:p-6 shadow-2xl backdrop-blur-md overflow-hidden">
      {/* Background glow behind Final Price */}
      <div className="absolute right-0 bottom-0 w-72 h-40 bg-blue-600/10 blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-stretch">
        {/* Overall Price */}
        <div className="rounded-lg border border-cyan-500/15 bg-[#02050f]/80 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="font-tech text-xs uppercase tracking-[0.2em] font-semibold flex items-center gap-1.5 text-slate-300">
              <Calculator className="w-3.5 h-3.5 text-slate-400" />
              OVERALL PRICE
            </span>
            <span className="text-[10px] font-code text-slate-500">GROSS</span>
          </div>
          <div className="font-code text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
            {formatCurrency(summary.overallPrice)}
          </div>
        </div>

        {/* Total Discount */}
        <div className="rounded-lg border border-cyan-500/15 bg-[#02050f]/80 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="font-tech text-xs uppercase tracking-[0.2em] font-semibold flex items-center gap-1.5 text-cyan-300">
              <ArrowDownRight className="w-3.5 h-3.5 text-cyan-400" />
              TOTAL DISCOUNT
            </span>
            <span className="text-[10px] font-code text-cyan-400/70">SAVINGS</span>
          </div>
          <div className="font-code text-xl sm:text-2xl font-bold text-cyan-400 tracking-tight">
            {formatCurrency(summary.totalDiscount)}
          </div>
        </div>

        {/* Final Price - PROMINENTLY HIGHLIGHTED WITH BLUE GLOW / BORDER */}
        <div className="relative rounded-lg border-2 border-cyan-400/80 bg-gradient-to-br from-[#061633] via-[#041026] to-[#020612] p-4 flex flex-col justify-between shadow-[0_0_30px_rgba(0,200,255,0.22)] transition-all">
          <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-400/15 border border-cyan-400/30 text-[9px] font-code text-cyan-200 uppercase tracking-widest">
            <Zap className="w-2.5 h-2.5 text-cyan-300 animate-pulse" />
            <span>NET PAYABLE</span>
          </div>
          
          <div className="text-cyan-300 mb-1">
            <span className="font-tech text-xs uppercase tracking-[0.25em] font-bold flex items-center gap-1.5 text-white">
              FINAL PRICE
            </span>
          </div>

          <div className="font-code text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-cyan-300 tracking-tight drop-shadow-[0_0_12px_rgba(56,189,248,0.4)]">
            {formatCurrency(summary.finalPrice)}
          </div>
        </div>
      </div>
    </div>
  );
};
