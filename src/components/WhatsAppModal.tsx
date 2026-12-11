import React, { useState } from 'react';
import { MessageSquare, Send, X, Copy, Check, ExternalLink, ShieldCheck, Phone } from 'lucide-react';
import { ProjectDetails, BillingComponent, BillingSummary } from '../types';
import { formatCurrency } from '../utils/formatters';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  details: ProjectDetails;
  components: BillingComponent[];
  summary: BillingSummary;
  onWhatsAppSent?: () => void;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({
  isOpen,
  onClose,
  details,
  components,
  summary,
  onWhatsAppSent,
}) => {
  const [recipientPhone, setRecipientPhone] = useState('');
  const [copied, setCopied] = useState(false);
  const senderNumber = '7200621273';
  const formattedSenderNumber = '+91 7200621273';

  if (!isOpen) return null;

  // Build a structured, professional WhatsApp message
  const generateMessage = (): string => {
    let msg = `*⚡ NEXORA HELIX — OFFICIAL PROJECT BILL*\n`;
    msg += `_Orchestrating Autonomous Intelligence_\n\n`;
    msg += `*Client:* ${details.clientName || 'Valued Client'}\n`;
    msg += `*Project:* ${details.projectName || 'Autonomous Project'}\n`;
    msg += `*Date:* ${details.date || new Date().toISOString().split('T')[0]}\n\n`;
    
    msg += `*━━━━━━━━━━━━━━━━━━━━━*\n`;
    msg += `*BILLING BREAKDOWN (ZERO TAX)*\n`;
    msg += `*━━━━━━━━━━━━━━━━━━━━━*\n`;

    components.forEach((item, index) => {
      const actual = item.actualPrice || 0;
      const discount = item.discount || 0;
      const finalPrice = Math.max(0, actual - discount);
      msg += `${index + 1}. *${item.name || 'Component'}*\n`;
      msg += `   • Actual: ${formatCurrency(actual)}\n`;
      if (discount > 0) {
        msg += `   • Discount: -${formatCurrency(discount)}\n`;
      }
      msg += `   • Final: ${formatCurrency(finalPrice)}\n`;
    });

    msg += `\n*━━━━━━━━━━━━━━━━━━━━━*\n`;
    msg += `*FINANCIAL SUMMARY*\n`;
    msg += `*━━━━━━━━━━━━━━━━━━━━━*\n`;
    msg += `• Gross Total: ${formatCurrency(summary.overallPrice)}\n`;
    msg += `• Total Discount: -${formatCurrency(summary.totalDiscount)}\n`;
    msg += `• *NET PAYABLE:* *${formatCurrency(summary.finalPrice)}*\n`;
    msg += `• Tax: Zero Tax / Zero GST Standard\n\n`;
    msg += `*Authorized WhatsApp Sender:* ${formattedSenderNumber}\n`;
    msg += `*Gateway Email:* irfan.shahinsha2005@gmail.com\n\n`;
    msg += `_Thank you for choosing Nexora Helix._`;

    return msg;
  };

  const messageText = generateMessage();

  const handleCopy = () => {
    navigator.clipboard.writeText(messageText);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  // Open WhatsApp with client's phone or official number
  const handleOpenWhatsApp = (targetNumber: string) => {
    // Clean phone number (strip non-digits)
    let clean = targetNumber.replace(/\D/g, '');
    if (!clean) {
      clean = senderNumber;
    }
    // If 10 digits without country code, prepend India code 91
    if (clean.length === 10) {
      clean = `91${clean}`;
    }

    const encoded = encodeURIComponent(messageText);
    const url = `https://wa.me/${clean}?text=${encoded}`;
    onWhatsAppSent?.();
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-xl border border-cyan-500/20 bg-[#050b18] p-6 shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2.5 border-b border-cyan-500/15 pb-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
            <MessageSquare className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h3 className="font-tech text-lg font-bold uppercase tracking-[0.2em] text-white">
              TRANSMIT VIA WHATSAPP
            </h3>
            <p className="font-tech text-[11px] text-cyan-400/80 tracking-wider">
              NEXORA HELIX INSTANT MESSAGING DISPATCH
            </p>
          </div>
        </div>

        {/* Sender Information Banner */}
        <div className="mb-4 p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-emerald-400" />
            <div>
              <p className="text-[10px] font-code text-slate-400 uppercase tracking-widest">
                OFFICIAL WHATSAPP SENDER
              </p>
              <p className="text-sm font-code font-bold text-emerald-300">
                {formattedSenderNumber}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded text-[10px] font-code font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            VERIFIED SENDER
          </span>
        </div>

        {/* Client Number Input */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-tech uppercase tracking-wider text-slate-300 mb-1.5">
              Client WhatsApp Number (Optional)
            </label>
            <div className="relative">
              <input
                type="tel"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="e.g. 9876543210 or +91 9876543210"
                className="w-full bg-[#02050f] border border-cyan-500/25 focus:border-emerald-400 rounded-lg px-3.5 py-2.5 text-sm font-sans text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Leave blank to dispatch directly from the official sender account ({formattedSenderNumber}).
            </p>
          </div>

          {/* Message Preview Box */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-tech uppercase tracking-wider text-slate-300">
                Formatted Message Preview
              </label>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1 text-[11px] font-tech text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">COPIED!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>COPY TEXT</span>
                  </>
                )}
              </button>
            </div>
            <div className="max-h-40 overflow-y-auto bg-[#02050f] border border-cyan-500/20 rounded-lg p-3 text-xs font-code text-slate-300 whitespace-pre-wrap select-text leading-relaxed">
              {messageText}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => handleOpenWhatsApp(recipientPhone || senderNumber)}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-tech font-bold uppercase text-xs tracking-[0.2em] bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>
                {recipientPhone.trim() ? 'SEND TO CLIENT' : 'TRANSMIT ON WHATSAPP'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenWhatsApp(senderNumber)}
              className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-lg font-tech font-bold uppercase text-xs tracking-wider bg-[#030814] hover:bg-[#07132a] border border-emerald-500/30 hover:border-emerald-400 text-emerald-300 transition-all cursor-pointer"
              title="Open chat with official sender +91 7200621273"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>SENDER CHAT</span>
            </button>
          </div>

          {/* Security & Verification note */}
          <div className="flex items-center gap-2 text-[10px] font-code text-slate-500 pt-1 border-t border-cyan-500/10">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>DIRECT ENCRYPTED WHATSAPP DISPATCH // NEXORA HELIX VERIFIED</span>
          </div>
        </div>
      </div>
    </div>
  );
};
