'use client';

import React from 'react';
import Link from 'next/link';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Landmark,
  FileSpreadsheet,
  ArrowUpRight,
  Receipt,
  CreditCard,
} from 'lucide-react';
import { MotionCard, MotionTableRow, StaggerGrid, StaggerItem } from '@/components/MotionPrimitives';

export interface AccountSummary {
  id: string;
  code: string;
  name: string;
  accountType: string;
  subGroup: string;
  openingBalance: number;
  voucherTotal: number;
}

export interface VoucherSummary {
  id: string;
  voucherNo: string;
  voucherType: string;
  voucherDate: string;
  accountName: string;
  partyName: string;
  referenceNo: string;
  amount: number;
  drCr: string;
  narration: string;
}

export default function AccountingOverviewClient({
  accounts,
  recentVouchers,
  totalOrderFobUsd,
  totalLcValueUsd,
  totalLcRealizedUsd,
  totalWoPayableUsd,
  monthlySalaryLiabilityBdt,
  paidPayrollTotalBdt,
}: {
  accounts: AccountSummary[];
  recentVouchers: VoucherSummary[];
  totalOrderFobUsd: number;
  totalLcValueUsd: number;
  totalLcRealizedUsd: number;
  totalWoPayableUsd: number;
  monthlySalaryLiabilityBdt: number;
  paidPayrollTotalBdt: number;
}) {
  const cashBankBalance = accounts
    .filter((a) => a.subGroup === 'Cash & Bank')
    .reduce((s, a) => s + a.openingBalance, 0);

  const totalIncomeBdt = accounts
    .filter((a) => a.accountType === 'Income')
    .reduce((s, a) => s + a.voucherTotal, 0);

  const totalExpenseBdt = accounts
    .filter((a) => a.accountType === 'Expense')
    .reduce((s, a) => s + a.voucherTotal, 0);

  const netCashInHand = cashBankBalance + totalIncomeBdt - totalExpenseBdt;
  const lcReceivableUsd = Math.max(0, totalLcValueUsd - totalLcRealizedUsd);
  const netProfitBdt = totalIncomeBdt - totalExpenseBdt;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Accounting &amp; Finance Control Center
            </h1>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              Live General Ledger
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Garments export L/C realization, supplier payables, factory payroll cost, and P&amp;L financial ledger.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/accounting/vouchers"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0952cc] transition"
          >
            <Receipt className="h-3.5 w-3.5" />
            <span>New Voucher</span>
          </Link>
          <Link
            href="/accounting/receivables-payables"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <CreditCard className="h-3.5 w-3.5" />
            <span>Export L/C &amp; Payables</span>
          </Link>
        </div>
      </div>

      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StaggerItem className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Cash &amp; Bank Balance</span>
            <Landmark className="h-4 w-4 text-[#0b63f6]" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            ৳{netCashInHand.toLocaleString()}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Opening: ৳{cashBankBalance.toLocaleString()}
          </div>
        </StaggerItem>

        <StaggerItem className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Export L/C Receivable</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-emerald-600">
            ${lcReceivableUsd.toLocaleString()}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Realized: ${totalLcRealizedUsd.toLocaleString()} / Order FOB: ${totalOrderFobUsd.toLocaleString()}
          </div>
        </StaggerItem>

        <StaggerItem className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Posted Expenses &amp; COGS</span>
            <TrendingDown className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            ৳{totalExpenseBdt.toLocaleString()}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            WO Payables: ${totalWoPayableUsd.toLocaleString()} | Monthly Payroll: ৳{monthlySalaryLiabilityBdt.toLocaleString()}
          </div>
        </StaggerItem>

        <StaggerItem className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Operating Surplus (P&amp;L)</span>
            <Wallet className="h-4 w-4 text-indigo-600" />
          </div>
          <div className={`mt-2 text-xl font-extrabold ${netProfitBdt >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            ৳{netProfitBdt.toLocaleString()}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Income: ৳{totalIncomeBdt.toLocaleString()} | Paid Payroll: ৳{paidPayrollTotalBdt.toLocaleString()}
          </div>
        </StaggerItem>
      </StaggerGrid>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <MotionCard className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Garments P&amp;L Ledger Summary
            </h2>
            <Link
              href="/accounting/chart-of-accounts"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0b63f6] hover:underline"
            >
              <span>Chart of Accounts</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {accounts
              .filter((a) => a.accountType === 'Income' || a.accountType === 'Expense')
              .map((a) => (
                <div key={a.id} className="flex items-center justify-between py-2">
                  <div>
                    <span className="font-mono text-[11px] text-slate-400 mr-2">{a.code}</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{a.name}</span>
                  </div>
                  <span
                    className={`font-mono font-bold ${
                      a.accountType === 'Income' ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {a.accountType === 'Income' ? '+' : '-'}৳{a.voucherTotal.toLocaleString()}
                  </span>
                </div>
              ))}
          </div>
        </MotionCard>

        <MotionCard delay={0.08} className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-[#0b63f6]" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Recent Posted Vouchers</h2>
            </div>
            <Link
              href="/accounting/vouchers"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0b63f6] hover:underline"
            >
              <span>All Vouchers</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                <tr>
                  <th className="py-2 px-2.5">Voucher</th>
                  <th className="py-2 px-2.5">Type</th>
                  <th className="py-2 px-2.5">Account / Party</th>
                  <th className="py-2 px-2.5">Ref</th>
                  <th className="py-2 px-2.5 text-right">Amount (৳)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentVouchers.map((v, idx) => (
                  <MotionTableRow key={v.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-2 px-2.5 font-mono font-bold text-[#0b63f6]">{v.voucherNo}</td>
                    <td className="py-2 px-2.5">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          v.voucherType === 'Receipt'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {v.voucherType}
                      </span>
                    </td>
                    <td className="py-2 px-2.5">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{v.accountName}</div>
                      <div className="text-[10px] text-slate-400">{v.partyName}</div>
                    </td>
                    <td className="py-2 px-2.5 font-mono text-slate-500">{v.referenceNo}</td>
                    <td className="py-2 px-2.5 text-right font-mono font-bold">
                      ৳{v.amount.toLocaleString()}
                    </td>
                  </MotionTableRow>
                ))}
              </tbody>
            </table>
          </div>
        </MotionCard>
      </div>
    </div>
  );
}
