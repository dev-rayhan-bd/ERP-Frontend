'use client';

import React, { useEffect, useState } from 'react';
import { Receipt, Plus, X, Loader2, CheckCircle2, Printer, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api, ApiClientError } from '@/lib/api-client';
import {
  downloadGarmentsExcel,
  printGarmentsReport,
  type GarmentsReportConfig,
} from '@/lib/erp-export';

interface AccountHead {
  id: string;
  code: string;
  name: string;
  accountType: string;
}

interface VoucherItem {
  id: string;
  voucherNo: string;
  voucherType: string;
  voucherDate: string;
  accountId: string;
  account: AccountHead;
  contraAccount: string;
  partyType: string | null;
  partyName: string | null;
  referenceNo: string | null;
  amount: number;
  drCr: string;
  narration: string;
  status: string;
}

export default function VouchersPage() {
  const [vouchers, setVouchers] = useState<VoucherItem[]>([]);
  const [accounts, setAccounts] = useState<AccountHead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [voucherType, setVoucherType] = useState('Payment');
  const [accountId, setAccountId] = useState('');
  const [contraAccount, setContraAccount] = useState('DBBL Corporate Bank A/C');
  const [partyType, setPartyType] = useState('Supplier');
  const [partyName, setPartyName] = useState('');
  const [referenceNo, setReferenceNo] = useState('');
  const [amount, setAmount] = useState(50000);
  const [narration, setNarration] = useState('');

  useEffect(() => {
    Promise.all([
      api.get<VoucherItem[]>('/accounting/vouchers'),
      api.get<AccountHead[]>('/accounting/accounts'),
    ])
      .then(([vRes, aRes]) => {
        setVouchers(vRes.data || []);
        const accs = aRes.data || [];
        setAccounts(accs);
        if (accs[0]) setAccountId(accs[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = filterType === 'ALL' ? vouchers : vouchers.filter((v) => v.voucherType === filterType);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountId || Number(amount) <= 0) return;
    setSaving(true);
    setErrorMsg('');
    try {
      const res = await api.post<VoucherItem>('/accounting/vouchers', {
        voucherType,
        accountId,
        contraAccount,
        partyType,
        partyName,
        referenceNo,
        amount: Number(amount),
        drCr: voucherType === 'Receipt' ? 'Credit' : 'Debit',
        narration: narration || `${voucherType} voucher entry`,
      });
      if (res.data) {
        setVouchers((prev) => [res.data, ...prev]);
        setIsModalOpen(false);
        setPartyName('');
        setReferenceNo('');
        setNarration('');
        setToast(`Posted ${res.data.voucherNo}`);
        setTimeout(() => setToast(''), 3000);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to post voucher.');
    } finally {
      setSaving(false);
    }
  };

  const buildVoucherReport = (): GarmentsReportConfig => {
    const visible = filterType === 'ALL' ? vouchers : vouchers.filter((v) => v.voucherType === filterType);
    const totalAmt = visible.reduce((s, v) => s + v.amount, 0);
    return {
      headerTag: 'GENERAL LEDGER',
      periodLabel: `Filter: ${filterType}`,
      subPeriodLabel: `Entries: ${visible.length}`,
      bannerTitle: 'ACCOUNTING VOUCHER & EXPENSE LEDGER SUMMARY',
      alerts: [{ label: 'Total Ledger Entries', value: visible.length, tone: 'green' }],
      kpis: [
        { label: 'TOTAL VOUCHER VALUE (BDT):', value: `৳${totalAmt.toLocaleString()}`, tone: 'cyan' },
        { label: 'Receipts', value: visible.filter((v) => v.voucherType === 'Receipt').length, tone: 'green' },
        { label: 'Payments', value: visible.filter((v) => v.voucherType === 'Payment').length, tone: 'yellow' },
      ],
      columns: [
        { header: 'SL', align: 'center' },
        { header: 'VOUCHER NO', align: 'center' },
        { header: 'TYPE', align: 'center' },
        { header: 'DATE', align: 'center' },
        { header: 'GL ACCOUNT HEAD', align: 'left' },
        { header: 'PARTY NAME', align: 'left' },
        { header: 'DR/CR', align: 'center' },
        { header: 'AMOUNT (BDT)', align: 'right' },
        { header: 'NARRATION', align: 'left' },
        { header: 'STATUS', align: 'center' },
      ],
      rows: visible.map((v, idx) => ({
        rowTone: v.voucherType === 'Payment' ? 'yellow' : 'normal',
        cellTones: { 7: 'cyan', 9: 'green' },
        cells: [
          idx + 1,
          v.voucherNo,
          v.voucherType,
          new Date(v.voucherDate).toLocaleDateString('en-GB'),
          `${v.account.code} - ${v.account.name}`,
          v.partyName || '-',
          v.drCr,
          v.amount.toLocaleString(),
          v.narration,
          v.status,
        ],
      })),
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Voucher &amp; Expense Ledger
            </h1>
            {loading && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500">
                <Loader2 className="h-3 w-3 animate-spin text-[#0b63f6]" />
                <span>Loading...</span>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Post Payment, Receipt, Journal, and Contra vouchers linked to Buyers, Suppliers, Utility bills &amp; Payroll.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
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
            onClick={() => downloadGarmentsExcel(buildVoucherReport(), 'Accounting-Vouchers-Summary')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00a854] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#008f47]"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </MotionButton>
          <MotionButton
            type="button"
            onClick={() => printGarmentsReport(buildVoucherReport())}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-900"
          >
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </MotionButton>
          <MotionButton
            onClick={() => { setErrorMsg(''); setIsModalOpen(true); }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0952cc]"
          >
            <Plus className="h-4 w-4" />
            <span>Create Voucher</span>
          </MotionButton>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {['ALL', 'Payment', 'Receipt', 'Journal', 'Contra'].map((t) => {
          const active = filterType === t;
          return (
            <MotionButton
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`relative rounded-md px-3 py-1.5 text-xs font-bold transition ${
                active
                  ? 'text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="voucher-filter-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  className="absolute inset-0 rounded-md bg-[#0b63f6]"
                />
              )}
              <span className="relative z-10">{t === 'ALL' ? `All (${vouchers.length})` : t}</span>
            </MotionButton>
          );
        })}
      </div>

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-[#d8e6f8] font-bold text-[#0f172a] dark:border-slate-800 dark:bg-slate-800 dark:text-white">
              <th className="py-2.5 px-3">Voucher No</th>
              <th className="py-2.5 px-3">Date</th>
              <th className="py-2.5 px-3">Type</th>
              <th className="py-2.5 px-3">Ledger Head</th>
              <th className="py-2.5 px-3">Bank / Cash</th>
              <th className="py-2.5 px-3">Party &amp; Ref</th>
              <th className="py-2.5 px-3">Narration</th>
              <th className="py-2.5 px-3 text-right">Amount (৳)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((v, idx) => (
              <MotionTableRow key={v.id} index={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{v.voucherNo}</td>
                <td className="py-2.5 px-3 text-slate-500">
                  {new Date(v.voucherDate).toLocaleDateString('en-GB')}
                </td>
                <td className="py-2.5 px-3">
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      v.voucherType === 'Receipt'
                        ? 'bg-emerald-100 text-emerald-700'
                        : v.voucherType === 'Payment'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {v.voucherType}
                  </span>
                </td>
                <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">
                  {v.account?.code} — {v.account?.name}
                </td>
                <td className="py-2.5 px-3 text-slate-500">{v.contraAccount}</td>
                <td className="py-2.5 px-3">
                  <div className="font-medium">{v.partyName || '-'}</div>
                  <div className="font-mono text-[10px] text-slate-400">{v.referenceNo || ''}</div>
                </td>
                <td className="py-2.5 px-3 max-w-xs truncate text-slate-500">{v.narration}</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                  ৳{v.amount.toLocaleString()}
                </td>
              </MotionTableRow>
            ))}
          </tbody>
        </table>
      </MotionCard>

      <AnimatedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-lg">
        <div className="w-full rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-[#0b63f6]" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Post Accounting Voucher</h3>
            </div>
            <MotionButton onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400 hover:text-slate-600">
              <X className="h-4 w-4" />
            </MotionButton>
          </div>
          <form onSubmit={handleCreate} className="p-5 space-y-3 text-xs">
            {errorMsg && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">Voucher Type</label>
                <select
                  value={voucherType}
                  onChange={(e) => setVoucherType(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-2 dark:bg-slate-800 dark:border-slate-700"
                >
                  <option value="Payment">Payment Voucher (PV)</option>
                  <option value="Receipt">Receipt Voucher (RV)</option>
                  <option value="Journal">Journal Voucher (JV)</option>
                  <option value="Contra">Contra (Cash/Bank)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Bank / Cash Account</label>
                <select
                  value={contraAccount}
                  onChange={(e) => setContraAccount(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-2 dark:bg-slate-800 dark:border-slate-700"
                >
                  <option value="DBBL Corporate Bank A/C">DBBL Corporate Bank A/C</option>
                  <option value="Factory Petty Cash Vault">Factory Petty Cash Vault</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold mb-1">Account Ledger Head</label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full h-8 rounded border border-slate-300 px-2 dark:bg-slate-800 dark:border-slate-700"
                required
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.code} — {a.name} ({a.accountType})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-bold mb-1">Party Type</label>
                <select
                  value={partyType}
                  onChange={(e) => setPartyType(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-2 dark:bg-slate-800 dark:border-slate-700"
                >
                  <option value="Supplier">Supplier</option>
                  <option value="Buyer">Buyer</option>
                  <option value="Employee">Employee</option>
                  <option value="Utility">Utility</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Party Name</label>
                <input
                  type="text"
                  placeholder="e.g. Square Knit"
                  value={partyName}
                  onChange={(e) => setPartyName(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-2.5 dark:bg-slate-800 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Ref (PO/LC/WO)</label>
                <input
                  type="text"
                  placeholder="e.g. PO-2026-00412"
                  value={referenceNo}
                  onChange={(e) => setReferenceNo(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-2.5 font-mono dark:bg-slate-800 dark:border-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold mb-1">Amount (BDT ৳)</label>
              <input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full h-8 rounded border border-slate-300 px-2.5 font-bold dark:bg-slate-800 dark:border-slate-700"
                required
              />
            </div>

            <div>
              <label className="block font-bold mb-1">Narration / Remarks</label>
              <input
                type="text"
                placeholder="Purpose of transaction..."
                value={narration}
                onChange={(e) => setNarration(e.target.value)}
                className="w-full h-8 rounded border border-slate-300 px-2.5 dark:bg-slate-800 dark:border-slate-700"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <MotionButton
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </MotionButton>
              <MotionButton
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-4 py-2 text-xs font-bold text-white shadow hover:bg-[#0952cc] disabled:opacity-50"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{saving ? 'Posting...' : 'Post Voucher'}</span>
              </MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>
    </div>
  );
}
