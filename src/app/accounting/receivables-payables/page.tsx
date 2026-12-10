'use client';

import React, { useEffect, useState } from 'react';
import { CreditCard, Plus, X, Loader2, CheckCircle2, DollarSign, Printer, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api, ApiClientError } from '@/lib/api-client';
import { downloadGarmentsExcel, printGarmentsReport, type GarmentsReportConfig } from '@/lib/erp-export';

interface LcItem {
  id: string;
  lcNo: string;
  invoiceNo: string;
  buyerName: string;
  poNo: string;
  lcValue: number;
  realizedAmount: number;
  issueDate: string;
  maturityDate: string;
  bankName: string;
  status: string;
}

export default function ReceivablesPayablesPage() {
  const [lcs, setLcs] = useState<LcItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [realizeTarget, setRealizeTarget] = useState<LcItem | null>(null);
  const [realizeAmount, setRealizeAmount] = useState(10000);
  const [toast, setToast] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [lcNo, setLcNo] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [buyerName, setBuyerName] = useState('AURORA TEXTILES');
  const [poNo, setPoNo] = useState('PO-2026-00412');
  const [lcValue, setLcValue] = useState(50000);
  const [maturityDate, setMaturityDate] = useState('2026-12-30');
  const [bankName, setBankName] = useState('Dutch-Bangla Bank PLC');

  useEffect(() => {
    api
      .get<LcItem[]>('/accounting/export-lcs')
      .then((res) => setLcs(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const handleAddLc = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await api.post<LcItem>('/accounting/export-lcs', {
        lcNo,
        invoiceNo,
        buyerName,
        poNo,
        lcValue: Number(lcValue),
        maturityDate,
        bankName,
      });
      if (res.data) {
        setLcs((prev) => [res.data, ...prev]);
        setIsNewModalOpen(false);
        setLcNo('');
        setInvoiceNo('');
        setToast(`Registered ${res.data.lcNo}`);
        setTimeout(() => setToast(''), 3000);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to register Export L/C.');
    }
  };

  const handleRealize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!realizeTarget) return;
    setErrorMsg('');
    try {
      const res = await api.post<LcItem>(`/accounting/export-lcs/${realizeTarget.id}/realize`, {
        amountUsd: Number(realizeAmount),
      });
      if (res.data) {
        setLcs((prev) => prev.map((item) => (item.id === res.data.id ? res.data : item)));
        setRealizeTarget(null);
        setToast(`Realized $${Number(realizeAmount).toLocaleString()} & posted Receipt Voucher!`);
        setTimeout(() => setToast(''), 3500);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to realize L/C payment.');
    }
  };

  const totalValue = lcs.reduce((s, l) => s + l.lcValue, 0);
  const totalRealized = lcs.reduce((s, l) => s + l.realizedAmount, 0);
  const totalPending = Math.max(0, totalValue - totalRealized);

  const buildLcReport = (): GarmentsReportConfig => ({
    headerTag: 'EXPORT RECEIVABLES',
    periodLabel: 'Master Export L/C Realization',
    subPeriodLabel: `Active L/Cs: ${lcs.length}`,
    bannerTitle: 'EXPORT L/C RECEIVABLES & COMMERCIAL INVOICES',
    alerts: [{ label: 'Open Receivables', value: `$${totalPending.toLocaleString()}`, tone: totalPending > 0 ? 'yellow' : 'green' }],
    kpis: [
      { label: 'TOTAL L/C VALUE:', value: `$${totalValue.toLocaleString()}`, tone: 'cyan' },
      { label: 'BANK REALIZED:', value: `$${totalRealized.toLocaleString()}`, tone: 'green' },
      { label: 'PENDING DUE:', value: `$${totalPending.toLocaleString()}`, tone: 'yellow' },
    ],
    columns: [
      { header: 'L/C NO', align: 'center' },
      { header: 'INVOICE NO', align: 'center' },
      { header: 'BUYER', align: 'left' },
      { header: 'PO NO', align: 'center' },
      { header: 'BANK', align: 'left' },
      { header: 'L/C VALUE ($)', align: 'right' },
      { header: 'REALIZED ($)', align: 'right' },
      { header: 'DUE ($)', align: 'right' },
      { header: 'STATUS', align: 'center' },
    ],
    rows: lcs.map((lc) => {
      const due = Math.max(0, lc.lcValue - lc.realizedAmount);
      return {
        rowTone: lc.status === 'Realized' ? 'normal' : 'yellow',
        cellTones: { 6: 'green', 8: lc.status === 'Realized' ? 'green' : 'cyan' },
        cells: [
          lc.lcNo,
          lc.invoiceNo,
          lc.buyerName,
          lc.poNo,
          lc.bankName,
          `$${lc.lcValue.toLocaleString()}`,
          `$${lc.realizedAmount.toLocaleString()}`,
          `$${due.toLocaleString()}`,
          lc.status,
        ],
      };
    }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Export L/C Receivables &amp; Commercial Invoices
            </h1>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-[#0b63f6]" />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Track buyer Master L/Cs, export commercial invoices, bank realization &amp; auto-posted Receipt Vouchers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <AnimatePresence>
            {toast && (
              <motion.span
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{toast}</span>
              </motion.span>
            )}
          </AnimatePresence>
          <MotionButton
            type="button"
            onClick={() => downloadGarmentsExcel(buildLcReport(), 'Export-LC-Receivables')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00a854] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#008f47]"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </MotionButton>
          <MotionButton
            type="button"
            onClick={() => printGarmentsReport(buildLcReport())}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-900"
          >
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </MotionButton>
          <MotionButton
            onClick={() => { setErrorMsg(''); setIsNewModalOpen(true); }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0952cc]"
          >
            <Plus className="h-4 w-4" />
            <span>Register Export L/C</span>
          </MotionButton>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Total Export L/C Value</div>
          <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
            ${totalValue.toLocaleString()}
          </div>
        </MotionCard>
        <MotionCard delay={0.05} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Bank Realized (USD)</div>
          <div className="mt-1 text-lg font-extrabold text-emerald-600">
            ${totalRealized.toLocaleString()}
          </div>
        </MotionCard>
        <MotionCard delay={0.1} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Pending Receivable (USD)</div>
          <div className="mt-1 text-lg font-extrabold text-amber-600">
            ${totalPending.toLocaleString()}
          </div>
        </MotionCard>
      </div>

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-[#d8e6f8] font-bold text-[#0f172a] dark:border-slate-800 dark:bg-slate-800 dark:text-white">
              <th className="py-2.5 px-3">L/C Number</th>
              <th className="py-2.5 px-3">Commercial Invoice</th>
              <th className="py-2.5 px-3">Buyer &amp; PO</th>
              <th className="py-2.5 px-3">Bank</th>
              <th className="py-2.5 px-3 text-right">L/C Value</th>
              <th className="py-2.5 px-3 text-right">Realized</th>
              <th className="py-2.5 px-3 text-right">Due Balance</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {lcs.map((lc, idx) => {
              const due = Math.max(0, lc.lcValue - lc.realizedAmount);
              return (
                <MotionTableRow key={lc.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{lc.lcNo}</td>
                  <td className="py-2.5 px-3 font-mono">{lc.invoiceNo}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-slate-900 dark:text-white">{lc.buyerName}</div>
                    <div className="font-mono text-[10px] text-slate-400">{lc.poNo}</div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">{lc.bankName}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold">${lc.lcValue.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-emerald-600">${lc.realizedAmount.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-600">${due.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                        lc.status === 'Realized'
                          ? 'bg-emerald-100 text-emerald-700'
                          : lc.status === 'Partial'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {lc.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    {due > 0 && (
                      <MotionButton
                        onClick={() => {
                          setErrorMsg('');
                          setRealizeTarget(lc);
                          setRealizeAmount(due);
                        }}
                        className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-700"
                      >
                        <DollarSign className="h-3 w-3" />
                        <span>Receive Payment</span>
                      </MotionButton>
                    )}
                  </td>
                </MotionTableRow>
              );
            })}
          </tbody>
        </table>
      </MotionCard>

      <AnimatedModal isOpen={isNewModalOpen} onClose={() => setIsNewModalOpen(false)} maxWidthClass="max-w-md">
        <div className="w-full rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#0b63f6]" />
              <h3 className="text-sm font-bold">Register Buyer Export L/C</h3>
            </div>
            <MotionButton onClick={() => setIsNewModalOpen(false)} className="rounded p-1 text-slate-400">
              <X className="h-4 w-4" />
            </MotionButton>
          </div>
          <form onSubmit={handleAddLc} className="p-5 space-y-3 text-xs">
            {errorMsg && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">L/C Number</label>
                <input
                  type="text"
                  placeholder="LC-2026-901"
                  value={lcNo}
                  onChange={(e) => setLcNo(e.target.value)}
                  className="w-full h-8 rounded border px-2.5 font-mono dark:bg-slate-800"
                  required
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Invoice No</label>
                <input
                  type="text"
                  placeholder="EXP-INV-2026-0500"
                  value={invoiceNo}
                  onChange={(e) => setInvoiceNo(e.target.value)}
                  className="w-full h-8 rounded border px-2.5 font-mono dark:bg-slate-800"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">Buyer Name</label>
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full h-8 rounded border px-2.5 dark:bg-slate-800"
                  required
                />
              </div>
              <div>
                <label className="block font-bold mb-1">PO Number</label>
                <input
                  type="text"
                  value={poNo}
                  onChange={(e) => setPoNo(e.target.value)}
                  className="w-full h-8 rounded border px-2.5 font-mono dark:bg-slate-800"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">L/C Value ($ USD)</label>
                <input
                  type="number"
                  value={lcValue}
                  onChange={(e) => setLcValue(Number(e.target.value))}
                  className="w-full h-8 rounded border px-2.5 font-bold dark:bg-slate-800"
                  required
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Maturity Date</label>
                <input
                  type="date"
                  value={maturityDate}
                  onChange={(e) => setMaturityDate(e.target.value)}
                  className="w-full h-8 rounded border px-2.5 dark:bg-slate-800"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block font-bold mb-1">Advising / Negotiating Bank</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full h-8 rounded border px-2.5 dark:bg-slate-800"
              />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <MotionButton type="button" onClick={() => setIsNewModalOpen(false)} className="rounded-lg border px-4 py-2 font-semibold">
                Cancel
              </MotionButton>
              <MotionButton type="submit" className="rounded-lg bg-[#0b63f6] px-4 py-2 font-bold text-white">
                Save Export L/C
              </MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>

      <AnimatedModal isOpen={Boolean(realizeTarget)} onClose={() => setRealizeTarget(null)} maxWidthClass="max-w-sm">
        {realizeTarget && (
          <div className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b pb-2">
              Record L/C Realization — {realizeTarget.lcNo}
            </h3>
            <form onSubmit={handleRealize} className="mt-3 space-y-3 text-xs">
              {errorMsg && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
              <p className="text-slate-500">
                Buyer: <strong>{realizeTarget.buyerName}</strong>. Recording payment automatically posts a Receipt Voucher in Accounting.
              </p>
              <div>
                <label className="block font-bold mb-1">Received Amount ($ USD)</label>
                <input
                  type="number"
                  min="1"
                  max={Math.max(1, realizeTarget.lcValue - realizeTarget.realizedAmount)}
                  value={realizeAmount}
                  onChange={(e) => setRealizeAmount(Number(e.target.value))}
                  className="w-full h-9 rounded border px-3 font-bold text-emerald-600 dark:bg-slate-800"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <MotionButton type="button" onClick={() => setRealizeTarget(null)} className="rounded-lg border px-3 py-1.5 font-semibold">
                  Cancel
                </MotionButton>
                <MotionButton type="submit" className="rounded-lg bg-emerald-600 px-4 py-1.5 font-bold text-white">
                  Confirm &amp; Post Voucher
                </MotionButton>
              </div>
            </form>
          </div>
        )}
      </AnimatedModal>
    </div>
  );
}
