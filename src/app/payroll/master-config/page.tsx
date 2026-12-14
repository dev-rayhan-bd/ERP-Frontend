'use client';

import React, { useEffect, useState } from 'react';
import { Sliders, Clock, Calculator, Building, Banknote, Award } from 'lucide-react';
import { api } from '@/lib/api-client';

interface ShiftRow {
  name: string;
  inTime: string;
  outTime: string;
  grace: string;
  lunch: string;
  workHours: number;
}

interface BankRow {
  unit: string;
  bankName: string;
  branch: string;
  routingNo: string;
  accountNo: string;
}

export default function PayrollMasterConfigPage() {
  const [activeTab, setActiveTab] = useState<'shift' | 'earn-leave' | 'bonus' | 'bank'>('shift');

  const [shifts, setShifts] = useState<ShiftRow[]>([
    { name: 'General 8H', inTime: '08:00 AM', outTime: '05:00 PM', grace: '15m', lunch: '01:00 PM - 02:00 PM', workHours: 8.0 },
    { name: 'Overtime 10H', inTime: '08:00 AM', outTime: '07:00 PM', grace: '15m', lunch: '01:00 PM - 02:00 PM', workHours: 10.0 },
    { name: 'Night 12H', inTime: '08:00 PM', outTime: '08:00 AM', grace: '10m', lunch: '12:00 AM - 01:00 AM', workHours: 12.0 },
  ]);
  const [bankMappings, setBankMappings] = useState<BankRow[]>([
    { unit: 'Regards Fashion Ltd.', bankName: 'Dutch-Bangla Bank Ltd. (DBBL)', branch: 'Gazipur Corporate Branch', routingNo: '090261724', accountNo: '115-120-0044819' },
  ]);

  useEffect(() => {
    api
      .get<{ shifts?: ShiftRow[]; unitBankMappings?: BankRow[] }>('/payroll/master-config')
      .then((res) => {
        if (res.data?.shifts?.length) setShifts(res.data.shifts);
        if (res.data?.unitBankMappings?.length) setBankMappings(res.data.unitBankMappings);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">HR & Payroll Master Configurations</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            17 reference masters: Factory shifts, statutory Earned Leave formulas, attendance bonus rules, and bank accounts.
          </p>
        </div>

        <div className="flex rounded-lg border border-slate-200 bg-white p-1 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900 shadow-sm">
          <button
            onClick={() => setActiveTab('shift')}
            className={`rounded-md px-3 py-1.5 transition ${
              activeTab === 'shift' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Factory Shifts
          </button>
          <button
            onClick={() => setActiveTab('earn-leave')}
            className={`rounded-md px-3 py-1.5 transition ${
              activeTab === 'earn-leave' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Earn Leave Formula
          </button>
          <button
            onClick={() => setActiveTab('bonus')}
            className={`rounded-md px-3 py-1.5 transition ${
              activeTab === 'bonus' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Attendance Bonus
          </button>
          <button
            onClick={() => setActiveTab('bank')}
            className={`rounded-md px-3 py-1.5 transition ${
              activeTab === 'bank' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Unit-to-Bank Mapping
          </button>
        </div>
      </div>

      {/* Tab 1: Factory Shifts */}
      {activeTab === 'shift' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Factory Shift Rosters</h3>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300">
                <th className="py-2.5 px-3">Shift Name</th>
                <th className="py-2.5 px-3 font-mono">In Time</th>
                <th className="py-2.5 px-3 font-mono">Out Time</th>
                <th className="py-2.5 px-3">Grace Period</th>
                <th className="py-2.5 px-3">Lunch Window</th>
                <th className="py-2.5 px-3 text-right">Standard Work Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {shifts.map((s) => (
                <tr key={s.name}>
                  <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">{s.name}</td>
                  <td className="py-2.5 px-3 font-mono text-emerald-600 font-bold">{s.inTime}</td>
                  <td className="py-2.5 px-3 font-mono text-purple-600 font-bold">{s.outTime}</td>
                  <td className="py-2.5 px-3 text-slate-500">{s.grace}</td>
                  <td className="py-2.5 px-3 text-slate-500">{s.lunch}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold">{s.workHours.toFixed(1)}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 2: Earn Leave Formula Setup */}
      {activeTab === 'earn-leave' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="border-b pb-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Statutory Earned Leave (EL) Formula Rules</h3>
            <p className="text-xs text-slate-500 mt-0.5">Statutory factory payroll formulas according to labour compliance standards.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4 space-y-2 dark:border-blue-900/60 dark:bg-blue-950/20">
              <span className="font-bold text-blue-800 dark:text-blue-300">Working Day Formula</span>
              <p className="font-mono text-sm font-black text-slate-900 dark:text-white">Formula: P (Total Present Days)</p>
              <p className="text-slate-500">Only actual present punches count towards annual earned leave accrual.</p>
            </div>
            <div className="rounded-lg border border-purple-200 bg-purple-50/50 p-4 space-y-2 dark:border-purple-900/60 dark:bg-purple-950/20">
              <span className="font-bold text-purple-800 dark:text-purple-300">Earn Leave Days Calculation</span>
              <p className="font-mono text-sm font-black text-slate-900 dark:text-white">Formula: P / 18</p>
              <p className="text-slate-500">Workers gain 1 day of paid earned leave for every 18 days of factory presence.</p>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 space-y-2 dark:border-emerald-900/60 dark:bg-emerald-950/20">
              <span className="font-bold text-emerald-800 dark:text-emerald-300">Earn Leave Daily Rate</span>
              <p className="font-mono text-sm font-black text-slate-900 dark:text-white">Formula: Gross Salary / 30</p>
              <p className="text-slate-500">Encashment daily wage calculated against full gross salary.</p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-4 space-y-2 dark:border-amber-900/60 dark:bg-amber-950/20">
              <span className="font-bold text-amber-800 dark:text-amber-300">Payable Cash Formula</span>
              <p className="font-mono text-sm font-black text-slate-900 dark:text-white">
                Formula: (Previous + New - Observed) * 0.5
              </p>
              <p className="text-slate-500">Max statutory accumulation: 40 Days. 50% paid as cash at year end.</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Attendance Bonus */}
      {activeTab === 'bonus' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Monthly Attendance Bonus Rules</h3>
          <div className="rounded-lg border p-4 text-xs space-y-2 bg-slate-50 dark:bg-slate-800/40">
            <div className="font-bold text-slate-800 dark:text-slate-200">Regular Attendance Allowance (৳800 / Month)</div>
            <p className="text-slate-500">
              Eligibility: 0 Unexcused Absences and maximum 1 Late Punch (&lt;=15m) within the active calendar month.
            </p>
          </div>
        </div>
      )}

      {/* Tab 4: Unit-to-Bank Mapping */}
      {activeTab === 'bank' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Unit To Bank Mapping</h3>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b bg-slate-50 dark:bg-slate-800/60">
                <th className="py-2 px-3">Factory Unit</th>
                <th className="py-2 px-3">Bank Name</th>
                <th className="py-2 px-3">Branch & Routing</th>
                <th className="py-2 px-3">Account Number</th>
                <th className="py-2 px-3">Pay Mode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {bankMappings.map((b) => (
                <tr key={b.accountNo}>
                  <td className="py-2.5 px-3 font-bold">{b.unit}</td>
                  <td className="py-2.5 px-3">{b.bankName}</td>
                  <td className="py-2.5 px-3">{b.branch} ({b.routingNo})</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-blue-600">{b.accountNo}</td>
                  <td className="py-2.5 px-3">Corporate Payroll BEFTN</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
