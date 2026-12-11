import React, { useState } from 'react';
import { Mail, Send, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface EmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientName: string;
  projectName: string;
  finalAmount: string;
  getPdfBase64: () => Promise<string | null>;
  onEmailSent?: (recipientEmail: string) => void;
}

export const EmailModal: React.FC<EmailModalProps> = ({
  isOpen,
  onClose,
  clientName,
  projectName,
  finalAmount,
  getPdfBase64,
  onEmailSent,
}) => {
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSending(true);
    setStatus('idle');
    setErrorMessage('');

    try {
      const pdfBase64 = await getPdfBase64();
      if (!pdfBase64) {
        throw new Error('Unable to generate PDF document attachment. Please ensure the preview is visible.');
      }
      
      const response = await fetch('/api/send-bill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientEmail: email,
          clientName: clientName || 'Valued Client',
          projectName: projectName || 'Autonomous Project',
          finalAmount,
          pdfBase64,
          filename: `Nexora_Helix_Bill_${(projectName || 'Project').replace(/\s+/g, '_')}.pdf`,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.details || data.error || 'Failed to dispatch email');
      }

      setStatus('success');
      onEmailSent?.(email);
      setTimeout(() => {
        onClose();
        setStatus('idle');
      }, 2500);
    } catch (err: any) {
      console.error('Email dispatch error:', err);
      setStatus('error');
      setErrorMessage(err.message || 'SMTP delivery failure. Please ensure recipient address is valid.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-xl border border-cyan-500/20 bg-[#050b18] p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 border-b border-cyan-500/15 pb-3 mb-4">
          <Mail className="w-5 h-5 text-cyan-400" />
          <h3 className="font-tech text-lg font-bold uppercase tracking-[0.2em] text-white">
            TRANSMIT BILL VIA EMAIL
          </h3>
        </div>

        <p className="text-xs text-slate-300 mb-4 leading-relaxed">
          Dispatch the official Nexora Helix Project Bill with the PDF attached directly via the autonomous mail gateway.
        </p>

        {status === 'success' ? (
          <div className="p-4 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            <div className="text-xs font-sans">
              <p className="font-bold font-tech uppercase tracking-wider">TRANSMISSION CONFIRMED</p>
              <p className="text-emerald-400/80">Project Bill dispatched to {email}.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <label className="block font-tech text-xs uppercase tracking-widest text-slate-300 mb-1.5">
                RECIPIENT EMAIL ADDRESS
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@enterprise.com"
                className="w-full bg-[#02050f] border border-cyan-500/25 focus:border-cyan-400 rounded-lg px-3.5 py-2.5 text-sm font-sans text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
              />
            </div>

            <div className="rounded-lg bg-cyan-950/20 border border-cyan-500/15 p-3 text-[11px] font-code text-cyan-300/80 space-y-1">
              <p>PROJECT: {projectName || 'UNTITLED'}</p>
              <p>FINAL PAYABLE: {finalAmount}</p>
              <p className="text-slate-400">GATEWAY: irfan.shahinsha2005@gmail.com</p>
              <p className="text-emerald-400">WHATSAPP SENDER: +91 7200621273</p>
            </div>

            {status === 'error' && (
              <div className="p-3 rounded bg-red-950/40 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg font-tech uppercase text-xs tracking-wider text-slate-400 hover:text-white border border-transparent hover:border-slate-800 cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={isSending}
                className="flex items-center gap-2 px-5 py-2 rounded-lg font-tech font-bold uppercase text-xs tracking-[0.2em] bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-black shadow-[0_0_15px_rgba(0,240,255,0.3)] disabled:opacity-50 transition-all cursor-pointer"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    SENDING...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    TRANSMIT NOW
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
