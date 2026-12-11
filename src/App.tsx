/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  BillingComponent,
  ProjectDetails,
  BillingSummary,
  BillingHistoryRecord,
  BillingChannel,
  BillingStatus,
} from './types';
import { Header } from './components/Header';
import { ProjectDetailsForm } from './components/ProjectDetailsForm';
import { ComponentTable } from './components/ComponentTable';
import { BillTotals } from './components/BillTotals';
import { BillPreview } from './components/BillPreview';
import { BillingHistory } from './components/BillingHistory';
import { Footer } from './components/Footer';
import { EmailModal } from './components/EmailModal';
import { WhatsAppModal } from './components/WhatsAppModal';
import { LogoManager } from './components/LogoManager';
import { NexoraHelixSvg } from './components/NexoraHelixSvg';
import { exportToPDF, generatePDFDocument } from './utils/pdfExport';
import { formatCurrency } from './utils/formatters';
import {
  DbHealthStatus,
  deleteBillingHistoryRecord,
  fetchBillingHistory,
  saveBillingHistoryRecord,
  updateBillingHistoryStatus,
} from './utils/billingHistoryApi';
import { PERMANENT_LOGO_BASE64 } from './constants/logoData';
import confetti from 'canvas-confetti';
import {
  Download,
  Mail,
  RotateCcw,
  FileText,
  CheckCircle2,
  Loader2,
  Sparkles,
  MessageSquare,
  History,
  BookmarkPlus,
  LayoutDashboard,
} from 'lucide-react';

// Default initial state matching the exact prompt example
const getInitialDetails = (): ProjectDetails => {
  let customLogoUrl: string | undefined = undefined;
  let logoPreset: 'logo-jpge' | 'logo-jpeg' | 'logo-jpg' | 'nexora-helix-logo' | 'cyber-helix' | 'techfinix-matrix' | 'custom' = 'logo-jpge';
  let logoFileName: string = 'logo.jpge';
  try {
    const savedLogo = localStorage.getItem('nexora_custom_logo');
    const savedPreset = localStorage.getItem('nexora_logo_preset') as any;
    const savedName = localStorage.getItem('nexora_logo_name');
    if (savedLogo) customLogoUrl = savedLogo;
    if (savedPreset) {
      logoPreset = savedPreset === 'cyber-helix' ? 'logo-jpge' : savedPreset;
    }
    if (savedName) logoFileName = savedName;
  } catch {
    // Ignore localStorage errors
  }
  return {
    clientName: 'VERTEX DIGITAL LABS',
    projectName: 'AUTONOMOUS CORE ARCHITECTURE',
    date: new Date().toISOString().split('T')[0],
    customLogoUrl: customLogoUrl || '/logo.jpge',
    logoPreset,
    logoFileName,
  };
};

const INITIAL_DETAILS: ProjectDetails = getInitialDetails();

const INITIAL_COMPONENTS: BillingComponent[] = [
  {
    id: 'comp-1',
    name: 'UI/UX DESIGN',
    actualPrice: 25000,
    discount: 3000,
    finalPrice: 22000,
  },
  {
    id: 'comp-2',
    name: 'FRONTEND DEVELOPMENT',
    actualPrice: 40000,
    discount: 5000,
    finalPrice: 35000,
  },
  {
    id: 'comp-3',
    name: 'BACKEND DEVELOPMENT',
    actualPrice: 30000,
    discount: 2000,
    finalPrice: 28000,
  },
];

export default function App() {
  const [details, setDetails] = useState<ProjectDetails>(INITIAL_DETAILS);
  const [components, setComponents] = useState<BillingComponent[]>(INITIAL_COMPONENTS);
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'generator' | 'history'>('generator');
  const [historyRecords, setHistoryRecords] = useState<BillingHistoryRecord[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [dbStatus, setDbStatus] = useState<DbHealthStatus | null>(null);
  const [isSavingHistory, setIsSavingHistory] = useState(false);

  const currentDocId = useMemo(
    () => `NXH-${Math.abs((details.projectName || '').length * 37 + 1042)}`,
    [details.projectName]
  );

  // Instant calculation of overall price, total discount, and final price
  const summary: BillingSummary = useMemo(() => {
    let overall = 0;
    let discountTotal = 0;
    let final = 0;

    components.forEach((item) => {
      const actual = Math.max(0, item.actualPrice || 0);
      const disc = Math.min(actual, Math.max(0, item.discount || 0));
      const fin = Math.max(0, actual - disc);

      overall += actual;
      discountTotal += disc;
      final += fin;
    });

    return {
      overallPrice: overall,
      totalDiscount: discountTotal,
      finalPrice: final,
    };
  }, [components]);

  // Show temporary toast notification
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  }, []);

  // Load billing history from MongoDB Atlas
  const loadBillingHistory = useCallback(async (checkDb = false) => {
    setIsHistoryLoading(true);
    setHistoryError(null);
    try {
      const result = await fetchBillingHistory({ check: checkDb });
      setHistoryRecords(result.records);
      if (result.db) {
        setDbStatus(result.db);
      }
    } catch (err: any) {
      setHistoryError(err?.message || 'Unable to load billing history');
    } finally {
      setIsHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBillingHistory(true);
  }, [loadBillingHistory]);

  // Persist current bill snapshot to MongoDB Atlas
  const persistBillToHistory = useCallback(
    async (
      channel: BillingChannel,
      options?: { recipientEmail?: string; silent?: boolean }
    ) => {
      setIsSavingHistory(true);
      try {
        const record = await saveBillingHistoryRecord({
          docId: currentDocId,
          clientName: details.clientName,
          projectName: details.projectName,
          date: details.date,
          clientEmail: details.clientEmail,
          recipientEmail: options?.recipientEmail,
          logoPreset: details.logoPreset,
          logoFileName: details.logoFileName,
          customLogoUrl: details.customLogoUrl,
          components,
          themeMode,
          channel,
        });
        setHistoryRecords((prev) => [record, ...prev]);
        setHistoryError(null);
        if (!options?.silent) {
          showToast(`Saved to MongoDB Billing History (${record.docId})`);
        }
      } catch (err: any) {
        console.error('Failed to save billing history:', err);
        if (!options?.silent) {
          showToast(err?.message || 'Failed to save bill to MongoDB');
        }
      } finally {
        setIsSavingHistory(false);
      }
    },
    [components, currentDocId, details, showToast, themeMode]
  );

  const handleUpdateHistoryStatus = useCallback(
    async (id: string, status: BillingStatus) => {
      try {
        const updated = await updateBillingHistoryStatus(id, status);
        setHistoryRecords((prev) =>
          prev.map((item) => (item._id === id ? updated : item))
        );
        showToast(`Invoice marked as ${status.toUpperCase()}`);
      } catch (err: any) {
        showToast(err?.message || 'Failed to update status');
      }
    },
    [showToast]
  );

  const handleDeleteHistoryRecord = useCallback(
    async (id: string) => {
      try {
        await deleteBillingHistoryRecord(id);
        setHistoryRecords((prev) => prev.filter((item) => item._id !== id));
        showToast('Removed record from Billing History');
      } catch (err: any) {
        showToast(err?.message || 'Failed to delete record');
      }
    },
    [showToast]
  );

  const handleLoadHistoryRecord = useCallback(
    (record: BillingHistoryRecord) => {
      setDetails((prev) => ({
        ...prev,
        clientName: record.clientName,
        projectName: record.projectName,
        date: record.date,
        clientEmail: record.clientEmail || record.recipientEmail || '',
        logoPreset: record.logoPreset || prev.logoPreset,
        logoFileName: record.logoFileName || prev.logoFileName,
        customLogoUrl: record.customLogoUrl || prev.customLogoUrl || '/logo.jpge',
      }));
      if (record.components?.length) {
        setComponents(record.components);
      }
      if (record.themeMode) {
        setThemeMode(record.themeMode);
      }
      setActiveView('generator');
      showToast(`Loaded ${record.docId} into Billing Generator`);
    },
    [showToast]
  );

  // Component manipulation handlers
  const handleAddComponent = () => {
    const newId = `comp-${Date.now()}`;
    const newComp: BillingComponent = {
      id: newId,
      name: '',
      actualPrice: 0,
      discount: 0,
      finalPrice: 0,
    };
    setComponents((prev) => [...prev, newComp]);
  };

  const handleUpdateComponent = (
    id: string,
    field: 'name' | 'actualPrice' | 'discount',
    value: string | number
  ) => {
    setComponents((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        let updated = { ...item, [field]: value };

        // Enforce validations:
        // No negative prices
        // No negative discounts
        // Discount capped at actual price
        let actual = Math.max(0, Number(updated.actualPrice) || 0);
        let discount = Math.max(0, Number(updated.discount) || 0);

        if (field === 'actualPrice') {
          actual = Math.max(0, Number(value) || 0);
          if (discount > actual) {
            discount = actual;
          }
        } else if (field === 'discount') {
          discount = Math.max(0, Number(value) || 0);
          if (discount > actual) {
            discount = actual;
          }
        }

        const calculatedFinal = Math.max(0, actual - discount);

        return {
          ...updated,
          actualPrice: actual,
          discount: discount,
          finalPrice: calculatedFinal,
        };
      })
    );
  };

  const handleDeleteComponent = (id: string) => {
    setComponents((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetToExample = () => {
    setDetails(INITIAL_DETAILS);
    setComponents(INITIAL_COMPONENTS);
    showToast('Restored default Nexora Helix project template');
  };

  const handleClearAll = () => {
    setDetails({
      clientName: '',
      projectName: '',
      date: new Date().toISOString().split('T')[0],
    });
    setComponents([
      {
        id: `comp-${Date.now()}`,
        name: '',
        actualPrice: 0,
        discount: 0,
        finalPrice: 0,
      },
    ]);
    showToast('Reset all billing fields');
  };

  // Trigger download PDF
  const handleDownloadPDF = async () => {
    if (isGeneratingPDF) return;

    setIsGeneratingPDF(true);

    const safeClient = (details.clientName || 'Client').replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeProject = (details.projectName || 'Project').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `Nexora_Helix_Bill_${safeProject}_${details.date || 'Bill'}.pdf`;

    try {
      await exportToPDF({
        elementId: 'nexora-bill-printable-document',
        filename,
        theme: themeMode,
        onSuccess: () => {
          setIsGeneratingPDF(false);
          showToast(`PDF downloaded: ${filename}`);
          void persistBillToHistory('pdf', { silent: true });

          // Celebratory futuristic particles
          try {
            confetti({
              particleCount: 50,
              spread: 60,
              origin: { y: 0.8 },
              colors: ['#00f0ff', '#0066ff', '#ffffff', '#38bdf8'],
            });
          } catch (e) {
            // Ignore if blocked
          }
        },
        onError: (err) => {
          setIsGeneratingPDF(false);
          console.error('Error generating PDF:', err);
          showToast('Failed to generate PDF. Please retry.');
        },
      });
    } catch (e) {
      setIsGeneratingPDF(false);
      showToast('Export failed. Please retry.');
    }
  };

  // Helper to generate base64 for email sending
  const getPdfBase64 = async (): Promise<string | null> => {
    try {
      const { dataUri } = await generatePDFDocument('nexora-bill-printable-document', themeMode);
      return dataUri;
    } catch (err) {
      console.error('Email dispatch error:', err);
      return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#02040a] text-slate-100 cyber-grid">
      {/* Header */}
      <Header
        customLogoUrl={details.customLogoUrl}
        logoPreset={details.logoPreset}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-cyan-500/15">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center bg-[#030814] border border-cyan-500/25 rounded-lg p-1 text-xs font-tech">
              <button
                type="button"
                onClick={() => setActiveView('generator')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded uppercase tracking-wider transition-all cursor-pointer ${
                  activeView === 'generator'
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-cyan-400" />
                BILL GENERATOR
              </button>
              <button
                id="billing-history-tab-btn"
                type="button"
                onClick={() => {
                  setActiveView('history');
                  void loadBillingHistory();
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded uppercase tracking-wider transition-all cursor-pointer ${
                  activeView === 'history'
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                <History className="w-3.5 h-3.5 text-cyan-400" />
                BILLING HISTORY
                <span className="ml-1 px-1.5 py-0.2 rounded bg-cyan-950/90 border border-cyan-500/35 text-[10px] font-code text-cyan-300">
                  {historyRecords.length}
                </span>
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs font-code text-cyan-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>CALCULATION ENGINE: ACTIVE</span>
              <span className="text-slate-700">//</span>
              <span className="text-slate-400">ZERO TAX MODE</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void persistBillToHistory('manual')}
              disabled={isSavingHistory}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-tech uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50"
              title="Save current bill to MongoDB Atlas Billing History"
            >
              <BookmarkPlus className="w-3.5 h-3.5 text-cyan-300" />
              {isSavingHistory ? 'SAVING...' : 'SAVE TO HISTORY'}
            </button>

            <button
              type="button"
              onClick={handleResetToExample}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#030814] hover:bg-[#07132a] border border-cyan-500/25 text-cyan-300 text-xs font-tech uppercase tracking-wider transition-all cursor-pointer"
              title="Load default sample values"
            >
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              LOAD SAMPLE DATA
            </button>

            <button
              type="button"
              onClick={handleClearAll}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#030814] hover:bg-[#1a0f1c] border border-cyan-500/15 hover:border-red-500/30 text-slate-400 hover:text-red-300 text-xs font-tech uppercase tracking-wider transition-all cursor-pointer"
              title="Clear all fields"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              CLEAR FORM
            </button>
          </div>
        </div>

        {/* DASHBOARD SYSTEM IDENTITY & LOGO PLACEMENT BANNER */}
        <div className="mb-6 p-4 sm:p-5 rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-[#030716] via-[#05102a] to-[#020615] shadow-[0_0_35px_rgba(0,102,255,0.18)] relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 relative flex items-center justify-center p-1.5 rounded-2xl bg-[#020510] border-2 border-cyan-400/50 shadow-[0_0_24px_rgba(0,240,255,0.35)] overflow-hidden">
              <img
                src={details.customLogoUrl || PERMANENT_LOGO_BASE64}
                alt="Dashboard Logo"
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = PERMANENT_LOGO_BASE64;
                }}
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-brand font-black text-xl sm:text-2xl tracking-wider text-white">
                  NEXORA <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">HELIX</span>
                </h1>
                <span className="text-[10px] font-code font-bold px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 uppercase tracking-wider">
                  DASHBOARD &amp; BILLING ENGINE
                </span>
              </div>
              <p className="font-tech text-xs sm:text-sm text-cyan-400/90 tracking-widest mt-1 uppercase font-semibold">
                ORCHESTRATING AUTONOMOUS INTELLIGENCE
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] font-code">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>ACTIVE LOGO:</span>
                  <span className="text-cyan-300 font-bold">{details.logoFileName || 'nexora-helix-logo.svg'}</span>
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-cyan-400/90 bg-cyan-950/50 px-2 py-0.5 rounded border border-cyan-500/25">
                  ✓ PLACED ON DASHBOARD &amp; BILLING
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end md:self-center">
            <div className="flex flex-col sm:items-end text-right text-xs font-code bg-[#020510] px-3.5 py-2 rounded-xl border border-cyan-500/25">
              <span className="text-slate-400 text-[10px] uppercase tracking-wider">WORKSPACE STATUS</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1 justify-end">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                LIVE SYNCHRONIZED
              </span>
              <span className="text-slate-400 text-[10px] mt-0.5">
                DOC ID: {currentDocId}
              </span>
            </div>
          </div>
        </div>

        {activeView === 'history' ? (
          <BillingHistory
            records={historyRecords}
            isLoading={isHistoryLoading}
            error={historyError}
            dbStatus={dbStatus}
            onRefresh={() => void loadBillingHistory(true)}
            onLoadRecord={handleLoadHistoryRecord}
            onUpdateStatus={handleUpdateHistoryStatus}
            onDeleteRecord={handleDeleteHistoryRecord}
            onSaveCurrent={() => persistBillToHistory('manual')}
            isSavingCurrent={isSavingHistory}
          />
        ) : (
        /* Two-column layout on Desktop, stacked on Mobile */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: BILLING FORM (lg:col-span-7) */}
          <section className="lg:col-span-7 space-y-6">
            {/* Logo & Brand Identity Manager */}
            <LogoManager
              details={details}
              onChange={setDetails}
            />

            {/* Project Details Card */}
            <ProjectDetailsForm
              details={details}
              onChange={setDetails}
            />

            {/* Components Dynamic Billing Table */}
            <ComponentTable
              components={components}
              onAddComponent={handleAddComponent}
              onUpdateComponent={handleUpdateComponent}
              onDeleteComponent={handleDeleteComponent}
            />

            {/* Price Calculations Totals */}
            <BillTotals summary={summary} />

            {/* PRIMARY ACTION BUTTONS */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              {/* Primary: DOWNLOAD PDF */}
              <button
                id="download-pdf-primary-btn"
                type="button"
                onClick={handleDownloadPDF}
                disabled={isGeneratingPDF}
                className="flex-1 flex items-center justify-center gap-3 py-4 px-8 rounded-xl font-brand font-extrabold text-sm sm:text-base uppercase tracking-[0.2em] bg-gradient-to-r from-[#00e5ff] via-[#38bdf8] to-[#0066ff] hover:from-[#38bdf8] hover:to-[#00e5ff] text-slate-950 shadow-[0_0_25px_rgba(0,229,255,0.3)] hover:shadow-[0_0_35px_rgba(0,229,255,0.5)] active:scale-[0.99] transition-all duration-200 cursor-pointer disabled:opacity-60"
              >
                {isGeneratingPDF ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    GENERATING PDF...
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5 stroke-[2.5]" />
                    DOWNLOAD PDF
                  </>
                )}
              </button>

              {/* Transmit via WhatsApp */}
              <button
                id="transmit-whatsapp-btn"
                type="button"
                onClick={() => setIsWhatsAppModalOpen(true)}
                className="flex items-center justify-center gap-2 py-4 px-5 rounded-xl font-tech font-bold text-xs sm:text-sm uppercase tracking-[0.2em] bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-500/40 hover:border-emerald-400 text-emerald-300 hover:text-emerald-100 shadow-md active:scale-95 transition-all cursor-pointer"
                title="Share bill via WhatsApp (+91 7200621273)"
              >
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span>WHATSAPP</span>
              </button>

              {/* Transmit via Email */}
              <button
                id="transmit-email-btn"
                type="button"
                onClick={() => setIsEmailModalOpen(true)}
                className="flex items-center justify-center gap-2 py-4 px-5 rounded-xl font-tech font-bold text-xs sm:text-sm uppercase tracking-[0.2em] bg-[#030814] hover:bg-[#07132a] border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 hover:text-white shadow-md active:scale-95 transition-all cursor-pointer"
                title="Send bill directly via email"
              >
                <Mail className="w-4 h-4 text-cyan-400" />
                <span>EMAIL</span>
              </button>

              {/* Save to MongoDB History */}
              <button
                id="save-history-btn"
                type="button"
                onClick={() => void persistBillToHistory('manual')}
                disabled={isSavingHistory}
                className="flex items-center justify-center gap-2 py-4 px-5 rounded-xl font-tech font-bold text-xs sm:text-sm uppercase tracking-[0.2em] bg-[#030814] hover:bg-[#07132a] border border-cyan-500/30 hover:border-cyan-400 text-cyan-200 hover:text-white shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                title="Save bill snapshot to MongoDB Atlas"
              >
                <BookmarkPlus className="w-4 h-4 text-cyan-400" />
                <span>{isSavingHistory ? 'SAVING' : 'SAVE'}</span>
              </button>
            </div>
          </section>

          {/* RIGHT: LIVE BILL PREVIEW (lg:col-span-5) */}
          <section className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
            <BillPreview
              details={details}
              components={components}
              summary={summary}
              themeMode={themeMode}
              onToggleTheme={setThemeMode}
            />

            {/* Mobile quick download button that appears below preview */}
            <div className="block lg:hidden pt-3">
              <button
                type="button"
                onClick={handleDownloadPDF}
                disabled={isGeneratingPDF}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-brand font-bold text-sm uppercase tracking-[0.2em] bg-gradient-to-r from-cyan-400 to-blue-500 text-black shadow-lg"
              >
                <Download className="w-4 h-4" />
                DOWNLOAD PDF
              </button>
            </div>
          </section>
        </div>
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* WhatsApp Dispatch Modal */}
      <WhatsAppModal
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        details={details}
        components={components}
        summary={summary}
        onWhatsAppSent={() => void persistBillToHistory('whatsapp', { silent: true })}
      />

      {/* Email Dispatch Modal */}
      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        clientName={details.clientName}
        projectName={details.projectName}
        finalAmount={formatCurrency(summary.finalPrice)}
        getPdfBase64={getPdfBase64}
        onEmailSent={(recipientEmail) =>
          void persistBillToHistory('email', { recipientEmail, silent: true })
        }
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-[#050b18] border border-cyan-400/80 text-cyan-200 px-4 py-3 rounded-lg shadow-[0_0_20px_rgba(0,240,255,0.25)] font-tech text-xs tracking-wider animate-in fade-in slide-in-from-bottom-5">
          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
