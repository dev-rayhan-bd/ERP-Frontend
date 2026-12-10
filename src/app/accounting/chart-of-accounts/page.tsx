'use client';

import React, { useEffect, useState } from 'react';
import { BookOpen, Plus, X, Loader2, Printer, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api, ApiClientError } from '@/lib/api-client';
import { downloadGarmentsExcel, printGarmentsReport, type GarmentsReportConfig } from '@/lib/erp-export';

interface AccountItem {
  id: string;
  code: string;
  name: string;
  accountType: string;
  subGroup: string;
  openingBalance: number;
  vouchers: Array<{ amount: number; drCr: string }>;
}

export default function ChartOfAccountsPage() {
  const [accounts, setAccounts] = useState<AccountItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [accountType, setAccountType] = useState('Expense');
  const [subGroup, setSubGroup] = useState('Factory Overhead');
  const [openingBalance, setOpeningBalance] = useState(0);

  useEffect(() => {
    api
      .get<AccountItem[]>('/accounting/accounts')
      .then((res) => setAccounts(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    setErrorMsg('');
    try {
      const res = await api.post<AccountItem>('/accounting/accounts', {
        code,
        name,
        accountType,
        subGroup,
        openingBalance: Number(openingBalance),
      });
      if (res.data) {
        setAccounts((prev) => [...prev, res.data].sort((a, b) => a.code.localeCompare(b.code)));
        setIsModalOpen(false);
        setCode('');
        setName('');
        setOpeningBalance(0);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to save ledger head.');
    }
  };

  const buildTrialBalanceReport = (): GarmentsReportConfig => ({
    headerTag: 'TRIAL BALANCE',
    periodLabel: 'FY 2026-27 General Ledger',
    subPeriodLabel: `Heads: ${accounts.length}`,
    bannerTitle: 'GARMENTS CHART OF ACCOUNTS & TRIAL BALANCE',
    alerts: [{ label: 'Total GL Heads', value: accounts.length, tone: 'green' }],
    kpis: [
      {
        label: 'TOTAL OPENING ASSETS (BDT):',
        value: `৳${accounts.filter((a) => a.accountType === 'Asset').reduce((s, a) => s + a.openingBalance, 0).toLocaleString()}`,
        tone: 'cyan',
      },
      {
        label: 'POSTED INCOME (BDT):',
        value: `৳${accounts.filter((a) => a.accountType === 'Income').reduce((s, a) => s + (a.vouchers || []).reduce((sv, v) => sv + v.amount, 0), 0).toLocaleString()}`,
        tone: 'green',
      },
      {
        label: 'POSTED EXPENSE (BDT):',
        value: `৳${accounts.filter((a) => a.accountType === 'Expense').reduce((s, a) => s + (a.vouchers || []).reduce((sv, v) => sv + v.amount, 0), 0).toLocaleString()}`,
        tone: 'yellow',
      },
    ],
    columns: [
      { header: 'GL CODE', align: 'center' },
      { header: 'ACCOUNT HEAD', align: 'left' },
      { header: 'TYPE', align: 'center' },
      { header: 'SUB-GROUP', align: 'left' },
      { header: 'OPENING (BDT)', align: 'right' },
      { header: 'POSTED ACTIVITY', align: 'right' },
      { header: 'CURRENT BALANCE', align: 'right' },
    ],
    rows: accounts.map((a) => {
      const activity = (a.vouchers || []).reduce((s, v) => s + v.amount, 0);
      const current = a.openingBalance + activity;
      return {
        cellTones: { 6: 'cyan' },
        cells: [a.code, a.name, a.accountType, a.subGroup, a.openingBalance.toLocaleString(), activity.toLocaleString(), current.toLocaleString()],
      };
    }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Chart of Accounts &amp; Trial Balance
            </h1>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-[#0b63f6]" />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Garments general ledger hierarchy: Assets, Liabilities, Export Revenue, COGS, Payroll &amp; Overheads.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MotionButton
            type="button"
            onClick={() => downloadGarmentsExcel(buildTrialBalanceReport(), 'Chart-of-Accounts-Trial-Balance')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00a854] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#008f47]"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </MotionButton>
          <MotionButton
            type="button"
            onClick={() => printGarmentsReport(buildTrialBalanceReport())}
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
            <span>Add Ledger Head</span>
          </MotionButton>
        </div>
      </div>

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-[#d8e6f8] font-bold text-[#0f172a] dark:border-slate-800 dark:bg-slate-800 dark:text-white">
              <th className="py-2.5 px-3">Code</th>
              <th className="py-2.5 px-3">Account Head</th>
              <th className="py-2.5 px-3">Type</th>
              <th className="py-2.5 px-3">Sub-Group</th>
              <th className="py-2.5 px-3 text-right">Opening (৳)</th>
              <th className="py-2.5 px-3 text-right">Posted Activity (৳)</th>
              <th className="py-2.5 px-3 text-right">Current Balance (৳)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {accounts.map((a, idx) => {
              const activity = (a.vouchers || []).reduce((s, v) => s + v.amount, 0);
              const current = a.openingBalance + activity;
              return (
                <MotionTableRow key={a.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{a.code}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">{a.name}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                        a.accountType === 'Asset'
                          ? 'bg-blue-100 text-blue-700'
                          : a.accountType === 'Income'
                            ? 'bg-emerald-100 text-emerald-700'
                            : a.accountType === 'Liability'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {a.accountType}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">{a.subGroup}</td>
                  <td className="py-2.5 px-3 text-right font-mono">৳{a.openingBalance.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-600">৳{activity.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                    ৳{current.toLocaleString()}
                  </td>
                </MotionTableRow>
              );
            })}
          </tbody>
        </table>
      </MotionCard>

      <AnimatedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-md">
        <div className="w-full rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#0b63f6]" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Add Ledger Account Head</h3>
            </div>
            <MotionButton onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400">
              <X className="h-4 w-4" />
            </MotionButton>
          </div>
          <form onSubmit={handleAdd} className="p-5 space-y-3 text-xs">
            {errorMsg && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">GL Code</label>
                <input
                  type="text"
                  placeholder="e.g. 5301"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-2.5 font-mono font-bold dark:bg-slate-800"
                  required
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Account Type</label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-2 dark:bg-slate-800"
                >
                  <option value="Asset">Asset</option>
                  <option value="Liability">Liability</option>
                  <option value="Income">Income</option>
                  <option value="Expense">Expense</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-bold mb-1">Account Title</label>
              <input
                type="text"
                placeholder="e.g. Garment Washing & ETP Cost"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-8 rounded border border-slate-300 px-2.5 dark:bg-slate-800"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">Sub-Group</label>
                <input
                  type="text"
                  value={subGroup}
                  onChange={(e) => setSubGroup(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-2.5 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Opening Balance (৳)</label>
                <input
                  type="number"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(Number(e.target.value))}
                  className="w-full h-8 rounded border border-slate-300 px-2.5 dark:bg-slate-800"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <MotionButton
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg border px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </MotionButton>
              <MotionButton
                type="submit"
                className="rounded-lg bg-[#0b63f6] px-4 py-2 text-xs font-bold text-white shadow hover:bg-[#0952cc]"
              >
                Save Account Head
              </MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>
    </div>
  );
}
