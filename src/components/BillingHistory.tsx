import React, { useState, useMemo } from 'react';
import {
  BillingHistoryRecord,
  BillingStatus,
  BillingChannel,
} from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { DbHealthStatus } from '../utils/billingHistoryApi';
import {
  Database,
  Search,
  RefreshCw,
  Trash2,
  ArrowUpRight,
  FileText,
  Mail,
  MessageSquare,
  Download,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Send,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Layers,
  TrendingUp,
} from 'lucide-react';

interface BillingHistoryProps {
  records: BillingHistoryRecord[];
  isLoading: boolean;
  error: string | null;
  dbStatus: DbHealthStatus | null;
  onRefresh: () => void;
  onLoadRecord: (record: BillingHistoryRecord) => void;
  onUpdateStatus: (id: string, status: BillingStatus) => Promise<void>;
  onDeleteRecord: (id: string) => Promise<void>;
  onSaveCurrent: () => Promise<void>;
  isSavingCurrent: boolean;
}

const CHANNEL_META: Record<
  BillingChannel,
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  manual: {
    label: 'SAVED',
    badgeClass: 'bg-cyan-950/70 text-cyan-300 border-cyan-500/35',
    icon: <BookmarkCheck className="w-3 h-3" />,
  },
  pdf: {
    label: 'PDF EXPORT',
    badgeClass: 'bg-blue-950/70 text-blue-300 border-blue-500/35',
    icon: <Download className="w-3 h-3" />,
  },
  email: {
    label: 'EMAIL SENT',
    badgeClass: 'bg-indigo-950/70 text-indigo-300 border-indigo-500/35',
    icon: <Mail className="w-3 h-3" />,
  },
  whatsapp: {
    label: 'WHATSAPP',
    badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/35',
    icon: <MessageSquare className="w-3 h-3" />,
  },
};

const STATUS_META: Record<
  BillingStatus,
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  saved: {
    label: 'SAVED',
    badgeClass: 'bg-slate-800/80 text-slate-300 border-slate-600/50',
    icon: <Clock className="w-3 h-3" />,
  },
  sent: {
    label: 'SENT',
    badgeClass: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40',
    icon: <Send className="w-3 h-3" />,
  },
  paid: {
    label: 'PAID',
    badgeClass: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
};

export const BillingHistory: React.FC<BillingHistoryProps> = ({
  records,
  isLoading,
  error,
  dbStatus,
  onRefresh,
  onLoadRecord,
  onUpdateStatus,
  onDeleteRecord,
  onSaveCurrent,
  isSavingCurrent,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BillingStatus>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (statusFilter !== 'all' && rec.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rec.clientName.toLowerCase().includes(q) ||
        rec.projectName.toLowerCase().includes(q) ||
        rec.docId.toLowerCase().includes(q) ||
        (rec.recipientEmail || '').toLowerCase().includes(q) ||
        (rec.clientEmail || '').toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, statusFilter]);

  const metrics = useMemo(() => {
    let totalValue = 0;
    let totalDiscounts = 0;
    let paidValue = 0;
    let paidCount = 0;

    records.forEach((rec) => {
      const finalAmt = rec.summary?.finalPrice || 0;
      totalValue += finalAmt;
      totalDiscounts += rec.summary?.totalDiscount || 0;
      if (rec.status === 'paid') {
        paidCount += 1;
        paidValue += finalAmt;
      }
    });

    return {
      totalCount: records.length,
      totalValue,
      totalDiscounts,
      paidCount,
      paidValue,
    };
  }, [records]);

  const handleStatusChange = async (id: string, nextStatus: BillingStatus) => {
    setBusyId(id);
    try {
      await onUpdateStatus(id, nextStatus);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    setBusyId(id);
    try {
      await onDeleteRecord(id);
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & MongoDB Connection Banner */}
      <div className="rounded-xl border border-cyan-500/25 bg-[#050b18]/90 p-5 sm:p-6 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-cyan-500/15 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-400/40 flex items-center justify-center shadow-[0_0_15px_rgba(0,240,255,0.2)]">
              <Database className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="font-tech text-xl font-bold uppercase tracking-[0.2em] text-white">
                BILLING HISTORY ARCHIVE
              </h2>
              <p className="text-xs font-code text-slate-400 mt-0.5">
                MONGODB ATLAS PERSISTENCE // CLUSTER0 //{' '}
                <span className="text-cyan-300">
                  {dbStatus?.database || 'nexora_helix_billing'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-code border ${
                error
                  ? 'bg-red-950/50 text-red-300 border-red-500/40'
                  : 'bg-emerald-950/40 text-emerald-300 border-emerald-500/35'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  error ? 'bg-red-400' : 'bg-emerald-400 animate-pulse'
                }`}
              />
              {error ? 'ATLAS CONNECTION ISSUE' : 'MONGODB ATLAS CONNECTED'}
            </span>

            <button
              type="button"
              onClick={onSaveCurrent}
              disabled={isSavingCurrent}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-tech font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 shadow-[0_0_15px_rgba(0,229,255,0.25)] transition-all cursor-pointer disabled:opacity-50"
            >
              <BookmarkCheck className="w-3.5 h-3.5" />
              {isSavingCurrent ? 'SAVING...' : 'SAVE CURRENT BILL'}
            </button>

            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-tech text-xs uppercase tracking-wider bg-[#030814] hover:bg-[#07132a] border border-cyan-500/30 text-cyan-300 transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              REFRESH
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-lg border border-cyan-500/15 bg-[#02050f]/90 p-3.5">
            <p className="text-[10px] font-code uppercase tracking-widest text-slate-400">
              TOTAL BILLS LOGGED
            </p>
            <p className="font-code text-2xl font-bold text-white mt-1">
              {metrics.totalCount}
            </p>
          </div>
          <div className="rounded-lg border border-cyan-500/15 bg-[#02050f]/90 p-3.5">
            <p className="text-[10px] font-code uppercase tracking-widest text-slate-400">
              TOTAL BILLED VOLUME
            </p>
            <p className="font-code text-2xl font-bold text-cyan-300 mt-1">
              {formatCurrency(metrics.totalValue)}
            </p>
          </div>
          <div className="rounded-lg border border-cyan-500/15 bg-[#02050f]/90 p-3.5">
            <p className="text-[10px] font-code uppercase tracking-widest text-slate-400">
              TOTAL DISCOUNTS
            </p>
            <p className="font-code text-2xl font-bold text-blue-400 mt-1">
              {formatCurrency(metrics.totalDiscounts)}
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-950/15 p-3.5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-code uppercase tracking-widest text-emerald-300/80">
                SETTLED / PAID
              </p>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <p className="font-code text-2xl font-bold text-emerald-300 mt-1">
              {formatCurrency(metrics.paidValue)}
            </p>
            <p className="text-[10px] font-code text-emerald-400/70 mt-0.5">
              {metrics.paidCount} OF {metrics.totalCount} INVOICES PAID
            </p>
          </div>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 rounded-xl border border-cyan-500/15 bg-[#050b18]/80 p-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-cyan-400/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by client name, project, doc ID, or email..."
            className="w-full bg-[#02050f] border border-cyan-500/25 focus:border-cyan-400 rounded-lg pl-10 pr-4 py-2 text-sm font-sans text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-[#02050f] border border-cyan-500/20 rounded-lg p-1">
          {(['all', 'saved', 'sent', 'paid'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded font-tech text-xs uppercase tracking-wider transition-all cursor-pointer ${
                statusFilter === status
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-4 flex items-start gap-3 text-red-200">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-tech font-bold uppercase tracking-wider text-red-300">
              FAILED TO SYNC WITH MONGODB ATLAS
            </p>
            <p className="font-code text-red-200/80">{error}</p>
            <p className="text-slate-400">
              Verify that MongoDB Atlas Network Access allows your current IP address and that dependencies are installed.
            </p>
          </div>
        </div>
      )}

      {/* Records List */}
      {isLoading && records.length === 0 ? (
        <div className="rounded-xl border border-cyan-500/20 bg-[#050b18]/80 p-12 text-center">
          <RefreshCw className="w-7 h-7 text-cyan-400 animate-spin mx-auto mb-3" />
          <p className="font-tech text-sm uppercase tracking-[0.2em] text-cyan-300">
            QUERYING MONGODB ATLAS...
          </p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="rounded-xl border border-cyan-500/20 bg-[#050b18]/80 p-12 text-center space-y-3">
          <FileText className="w-10 h-10 text-cyan-500/40 mx-auto" />
          <h3 className="font-tech text-base font-bold uppercase tracking-[0.2em] text-slate-200">
            {records.length === 0 ? 'NO BILLING HISTORY YET' : 'NO MATCHING RECORDS'}
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {records.length === 0
              ? 'Save the current project bill or export a PDF, Email, or WhatsApp bill to automatically record it in MongoDB Atlas.'
              : 'Try adjusting your search query or status filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRecords.map((record) => {
            const channelMeta = CHANNEL_META[record.channel] || CHANNEL_META.manual;
            const statusMeta = STATUS_META[record.status] || STATUS_META.saved;
            const isExpanded = expandedId === record._id;
            const isBusy = busyId === record._id;

            return (
              <div
                key={record._id}
                className="rounded-xl border border-cyan-500/20 hover:border-cyan-400/45 bg-[#050b18]/90 p-4 sm:p-5 transition-all shadow-lg"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Client, Project & Meta */}
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-cyan-950/70 border border-cyan-500/30 font-code text-[11px] font-bold text-cyan-300">
                        {record.docId}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-code text-[10px] uppercase ${channelMeta.badgeClass}`}
                      >
                        {channelMeta.icon}
                        {channelMeta.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-code text-[10px] uppercase ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.icon}
                        {statusMeta.label}
                      </span>
                      <span className="text-[11px] font-code text-slate-500">
                        BILL DATE: {formatDate(record.date)}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-tech text-base sm:text-lg font-bold text-white uppercase tracking-wide truncate">
                        {record.projectName}
                      </h3>
                      <p className="text-xs font-sans text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5">
                        <span>
                          <span className="text-slate-500 uppercase font-code text-[10px]">
                            CLIENT:{' '}
                          </span>
                          <span className="font-semibold text-cyan-200">
                            {record.clientName}
                          </span>
                        </span>
                        {record.recipientEmail && (
                          <span className="text-indigo-300 font-code text-[11px]">
                            → {record.recipientEmail}
                          </span>
                        )}
                        <span className="text-slate-500 font-code text-[11px] inline-flex items-center gap-1">
                          <Layers className="w-3 h-3" />
                          {record.components?.length || 0} ITEMS
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Middle: Pricing Summary */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 lg:gap-6 border-t lg:border-t-0 border-cyan-500/10 pt-3 lg:pt-0">
                    <div className="text-left sm:text-right">
                      <p className="text-[10px] font-code text-slate-500 uppercase">
                        GROSS / DISC
                      </p>
                      <p className="text-xs font-code text-slate-300">
                        {formatCurrency(record.summary?.overallPrice || 0)}{' '}
                        <span className="text-cyan-400">
                          (-{formatCurrency(record.summary?.totalDiscount || 0)})
                        </span>
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-[10px] font-code text-cyan-400/80 uppercase">
                        NET PAYABLE
                      </p>
                      <p className="font-code text-lg sm:text-xl font-extrabold text-white">
                        {formatCurrency(record.summary?.finalPrice || 0)}
                      </p>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-2 ml-auto">
                      <select
                        aria-label={`Status for ${record.projectName}`}
                        value={record.status}
                        disabled={isBusy}
                        onChange={(e) =>
                          handleStatusChange(record._id, e.target.value as BillingStatus)
                        }
                        className="bg-[#02050f] border border-cyan-500/25 rounded-lg px-2.5 py-1.5 text-[11px] font-code uppercase text-slate-200 focus:outline-none focus:border-cyan-400 cursor-pointer"
                      >
                        <option value="saved">SAVED</option>
                        <option value="sent">SENT</option>
                        <option value="paid">PAID</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => onLoadRecord(record)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 font-tech text-xs uppercase tracking-wider transition-all cursor-pointer"
                        title="Load this bill into the generator"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        LOAD
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : record._id)
                        }
                        className="p-1.5 rounded-lg bg-[#02050f] border border-cyan-500/20 hover:border-cyan-400/40 text-slate-400 hover:text-cyan-300 transition-all cursor-pointer"
                        title="Toggle line item breakdown"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(record._id)}
                        onMouseLeave={() => {
                          if (confirmDeleteId === record._id) setConfirmDeleteId(null);
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-tech text-xs uppercase transition-all cursor-pointer ${
                          confirmDeleteId === record._id
                            ? 'bg-red-600/30 border-red-400 text-red-200'
                            : 'bg-[#02050f] border-cyan-500/15 hover:border-red-500/40 text-slate-400 hover:text-red-300'
                        }`}
                        title={
                          confirmDeleteId === record._id
                            ? 'Click again to confirm deletion'
                            : 'Delete record from MongoDB'
                        }
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {confirmDeleteId === record._id && <span>CONFIRM</span>}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expandable Component Breakdown */}
                {isExpanded && (
                  <div className="mt-4 pt-3 border-t border-cyan-500/15">
                    <div className="flex items-center justify-between text-[10px] font-code text-slate-500 uppercase mb-2">
                      <span>COMPONENT BREAKDOWN</span>
                      <span>
                        LOGGED: {new Date(record.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="overflow-x-auto rounded-lg border border-cyan-500/15 bg-[#02050f]">
                      <table className="w-full text-left text-xs font-code">
                        <thead>
                          <tr className="border-b border-cyan-500/15 text-slate-400 text-[10px] uppercase">
                            <th className="py-2 px-3">Component</th>
                            <th className="py-2 px-3 text-right">Actual</th>
                            <th className="py-2 px-3 text-right">Discount</th>
                            <th className="py-2 px-3 text-right">Final</th>
                          </tr>
                        </thead>
                        <tbody>
                          {record.components.map((comp, index) => (
                            <tr
                              key={comp.id || index}
                              className="border-b border-cyan-500/10 last:border-b-0 text-slate-200"
                            >
                              <td className="py-2 px-3 font-sans font-medium">
                                {comp.name || `Component ${index + 1}`}
                              </td>
                              <td className="py-2 px-3 text-right text-slate-300">
                                {formatCurrency(comp.actualPrice)}
                              </td>
                              <td className="py-2 px-3 text-right text-cyan-400">
                                -{formatCurrency(comp.discount)}
                              </td>
                              <td className="py-2 px-3 text-right font-bold text-white">
                                {formatCurrency(comp.finalPrice)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
