import React from 'react';
import { BillingComponent } from '../types';
import { padZero, formatCurrency } from '../utils/formatters';
import { Plus, Trash2, ShieldAlert, Cpu } from 'lucide-react';

interface ComponentTableProps {
  components: BillingComponent[];
  onAddComponent: () => void;
  onUpdateComponent: (id: string, field: 'name' | 'actualPrice' | 'discount', value: string | number) => void;
  onDeleteComponent: (id: string) => void;
}

export const ComponentTable: React.FC<ComponentTableProps> = ({
  components,
  onAddComponent,
  onUpdateComponent,
  onDeleteComponent,
}) => {
  return (
    <div className="relative rounded-xl border border-cyan-500/20 bg-[#050b18]/90 p-5 sm:p-6 shadow-2xl backdrop-blur-md overflow-hidden">
      {/* Corner ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-10 bg-cyan-500/5 blur-2xl pointer-events-none" />

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-cyan-500/15 pb-4 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-2 bg-blue-500 rounded-sm rotate-45 shadow-[0_0_8px_#3b82f6]" />
          <h2 className="font-tech text-lg sm:text-xl font-bold uppercase tracking-[0.2em] text-white">
            PROJECT COMPONENTS
          </h2>
          <span className="text-[11px] font-code text-cyan-400 bg-cyan-950/40 border border-cyan-500/25 px-2 py-0.5 rounded-full ml-1">
            {components.length} {components.length === 1 ? 'UNIT' : 'UNITS'}
          </span>
        </div>

        {/* Secondary + ADD COMPONENT button */}
        <button
          id="add-component-top-btn"
          type="button"
          onClick={onAddComponent}
          className="flex items-center justify-center gap-2 bg-[#030814] hover:bg-[#07132a] border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 hover:text-white px-4 py-2 rounded-lg font-tech uppercase text-xs tracking-widest transition-all duration-200 shadow-sm active:scale-95 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-cyan-400" />
          + ADD COMPONENT
        </button>
      </div>

      {/* Desktop Table View */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[620px]">
          <thead>
            <tr className="border-b border-cyan-500/15 font-tech text-xs uppercase tracking-widest text-slate-400 bg-[#02050f]/80">
              <th className="py-3 px-3 w-16 text-center">S.NO</th>
              <th className="py-3 px-3">COMPONENT</th>
              <th className="py-3 px-3 w-36">ACTUAL PRICE (₹)</th>
              <th className="py-3 px-3 w-36">DISCOUNT (₹)</th>
              <th className="py-3 px-3 w-36">FINAL PRICE</th>
              <th className="py-3 px-3 w-16 text-center">ACTION</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cyan-500/10 font-sans text-sm">
            {components.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-500 font-tech uppercase tracking-widest">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Cpu className="w-8 h-8 text-slate-600" />
                    <span>NO COMPONENTS REGISTERED. CLICK &quot;+ ADD COMPONENT&quot; TO BEGIN.</span>
                  </div>
                </td>
              </tr>
            ) : (
              components.map((item, index) => {
                const isDiscountExcessive = item.discount > item.actualPrice;
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-cyan-950/20 transition-colors group"
                  >
                    {/* S.NO */}
                    <td className="py-3 px-3 text-center font-code text-cyan-400 font-semibold text-xs tracking-wider">
                      {padZero(index + 1)}
                    </td>

                    {/* COMPONENT NAME */}
                    <td className="py-3 px-3">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => onUpdateComponent(item.id, 'name', e.target.value)}
                        placeholder="e.g. UI/UX DESIGN"
                        className="w-full bg-[#02050f] border border-cyan-500/20 focus:border-cyan-400 rounded px-3 py-2 text-sm font-sans uppercase text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-400/40 transition-all tracking-wide"
                      />
                    </td>

                    {/* ACTUAL PRICE */}
                    <td className="py-3 px-3">
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-code text-xs">
                          ₹
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="500"
                          value={item.actualPrice === 0 ? '' : item.actualPrice}
                          onChange={(e) => {
                            const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value));
                            onUpdateComponent(item.id, 'actualPrice', val);
                          }}
                          placeholder="0"
                          className="w-full bg-[#02050f] border border-cyan-500/20 focus:border-cyan-400 rounded pl-6 pr-2.5 py-2 text-sm font-code text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-400/40 transition-all text-right font-medium"
                        />
                      </div>
                    </td>

                    {/* DISCOUNT */}
                    <td className="py-3 px-3">
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-code text-xs">
                          ₹
                        </span>
                        <input
                          type="number"
                          min="0"
                          max={item.actualPrice}
                          step="500"
                          value={item.discount === 0 ? '' : item.discount}
                          onChange={(e) => {
                            const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value));
                            onUpdateComponent(item.id, 'discount', val);
                          }}
                          placeholder="0"
                          className={`w-full bg-[#02050f] border ${
                            isDiscountExcessive ? 'border-amber-500/60 focus:border-amber-400' : 'border-cyan-500/20 focus:border-cyan-400'
                          } rounded pl-6 pr-2.5 py-2 text-sm font-code text-cyan-300 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-400/40 transition-all text-right font-medium`}
                        />
                      </div>
                      {isDiscountExcessive && (
                        <div className="flex items-center gap-1 text-[10px] text-amber-400 mt-1">
                          <ShieldAlert className="w-3 h-3 shrink-0" />
                          <span>Discount capped</span>
                        </div>
                      )}
                    </td>

                    {/* FINAL PRICE (Calculated) */}
                    <td className="py-3 px-3 font-code text-right font-bold text-sm text-cyan-300 tracking-wider">
                      <span className="bg-cyan-950/30 border border-cyan-500/25 px-2.5 py-1.5 rounded inline-block">
                        {formatCurrency(item.finalPrice)}
                      </span>
                    </td>

                    {/* ACTION (Delete button) */}
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => onDeleteComponent(item.id)}
                        title="Delete component"
                        className="inline-flex items-center justify-center w-8 h-8 rounded text-slate-500 hover:text-red-400 hover:bg-red-950/30 border border-transparent hover:border-red-500/30 transition-all active:scale-90 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Button Row */}
      <div className="mt-5 pt-4 border-t border-cyan-500/15 flex items-center justify-between">
        <button
          id="add-component-bottom-btn"
          type="button"
          onClick={onAddComponent}
          className="flex items-center justify-center gap-2 bg-[#030814] hover:bg-[#07132a] border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 hover:text-white px-5 py-2.5 rounded-lg font-tech uppercase text-xs sm:text-sm tracking-[0.2em] transition-all duration-200 shadow-md active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-cyan-400" />
          + ADD COMPONENT
        </button>

        <span className="text-[11px] font-code text-slate-400 hidden sm:inline-block">
          CALCULATION: ACTUAL PRICE - DISCOUNT = FINAL PRICE
        </span>
      </div>
    </div>
  );
};
