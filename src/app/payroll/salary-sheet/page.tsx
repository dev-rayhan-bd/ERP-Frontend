'use client';

import React, { useEffect, useState } from 'react';
import { Banknote, FileText, CheckCircle2, Loader2, Printer, Send, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api, ApiClientError } from '@/lib/api-client';
import {
  downloadGarmentsExcel,
  printGarmentsReport,
  type GarmentsReportConfig,
} from '@/lib/erp-export';

interface PayrollRow {
  id: string;
  monthKey: string;
  empCode: string;
  empName: string;
  department: string;
  designation: string;
  grossSalary: number;
  basicSalary: number;
  houseRent: number;
  medicalAllow: number;
  conveyanceAllow: number;
  foodAllow: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  otHours: number;
  otAmount: number;
  attendanceBonus: number;
  absentDeduction: number;
  advanceDeduction: number;
  netPayable: number;
  payMode: string;
  status: string;
}

export default function SalarySheetPage() {
  const [runs, setRuns] = useState<PayrollRow[]>([]);
  const [monthKey, setMonthKey] = useState('2026-11');
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [toast, setToast] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedSlip, setSelectedSlip] = useState<PayrollRow | null>(null);

  useEffect(() => {
    api
      .get<PayrollRow[]>('/payroll/salary-sheet')
      .then((res) => {
        const list = res.data || [];
        setRuns(list);
        if (list[0]?.monthKey) setMonthKey(list[0].monthKey);
      })
      .finally(() => setLoading(false));
  }, []);

  const currentMonthRows = runs.filter((r) => r.monthKey === monthKey);
  const totalNet = currentMonthRows.reduce((s, r) => s + r.netPayable, 0);
  const totalOt = currentMonthRows.reduce((s, r) => s + r.otAmount, 0);
  const totalBonus = currentMonthRows.reduce((s, r) => s + r.attendanceBonus, 0);
  const allPaid = currentMonthRows.length > 0 && currentMonthRows.every((r) => r.status === 'Paid');

  const handleGenerate = async () => {
    setWorking(true);
    setErrorMsg('');
    try {
      const res = await api.post<PayrollRow[]>('/payroll/salary-sheet/generate', { monthKey });
      if (res.data) {
        setRuns((prev) => [...prev.filter((r) => r.monthKey !== monthKey), ...res.data]);
        setToast(`Generated salary sheet for ${monthKey} (${res.data.length} employees)`);
        setTimeout(() => setToast(''), 3500);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to generate salary sheet.');
    } finally {
      setWorking(false);
    }
  };

  const handleDisburseToAccounting = async () => {
    setWorking(true);
    setErrorMsg('');
    try {
      const res = await api.post<PayrollRow[]>('/payroll/salary-sheet/pay', { monthKey });
      if (res.data) {
        setRuns((prev) => [...prev.filter((r) => r.monthKey !== monthKey), ...res.data]);
        setToast('Salary Paid & Payment Voucher auto-posted to Accounting!');
        setTimeout(() => setToast(''), 4000);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to disburse payroll.');
    } finally {
      setWorking(false);
    }
  };

  const buildSalarySheetReport = (): GarmentsReportConfig => ({
    headerTag: `PAYROLL ${monthKey}`,
    periodLabel: `Wage Month: ${monthKey}`,
    subPeriodLabel: `Employees: ${currentMonthRows.length}`,
    bannerTitle: `MONTHLY SALARY & WAGE SUMMARY (${monthKey})`,
    alerts: [
      { label: 'Disbursement Status', value: allPaid ? 'PAID' : 'PENDING', tone: allPaid ? 'green' : 'yellow' },
    ],
    kpis: [
      { label: 'TOTAL NET PAYABLE (BDT):', value: `৳${totalNet.toLocaleString()}`, tone: 'cyan' },
      { label: 'Employees in Sheet', value: currentMonthRows.length, tone: 'magenta' },
      { label: 'Total OT Pay', value: `৳${totalOt.toLocaleString()}`, tone: 'yellow' },
      { label: 'Hajira Bonus', value: `৳${totalBonus.toLocaleString()}`, tone: 'green' },
    ],
    columns: [
      { header: 'SL', align: 'center' },
      { header: 'EMP CODE', align: 'center' },
      { header: 'EMPLOYEE NAME', align: 'left' },
      { header: 'DEPT / DESIGNATION', align: 'left' },
      { header: 'GROSS (BDT)', align: 'right' },
      { header: 'BASIC', align: 'right' },
      { header: 'H.RENT', align: 'right' },
      { header: 'P / A / L', align: 'center' },
      { header: 'OT PAY', align: 'right' },
      { header: 'BONUS', align: 'right' },
      { header: 'ABSENT DED.', align: 'right' },
      { header: 'NET PAYABLE', align: 'right' },
      { header: 'STATUS', align: 'center' },
    ],
    rows: currentMonthRows.map((r, idx) => ({
      rowTone: r.absentDays > 0 ? 'yellow' : 'normal',
      cellTones: {
        11: 'cyan',
        12: r.status === 'Paid' ? 'green' : 'yellow',
      },
      cells: [
        idx + 1,
        r.empCode,
        r.empName,
        `${r.department} / ${r.designation}`,
        r.grossSalary.toLocaleString(),
        r.basicSalary.toLocaleString(),
        r.houseRent.toLocaleString(),
        `${r.presentDays}/${r.absentDays}/${r.lateDays}`,
        `${r.otAmount.toLocaleString()} (${r.otHours}h)`,
        r.attendanceBonus.toLocaleString(),
        r.absentDeduction.toLocaleString(),
        r.netPayable.toLocaleString(),
        r.status,
      ],
    })),
  });

  const printSinglePayslip = (r: PayrollRow) => {
    printGarmentsReport({
      orientation: 'portrait',
      headerTag: `PAYSLIP ${r.empCode}`,
      periodLabel: `Month: ${r.monthKey}`,
      subPeriodLabel: `Pay Mode: ${r.payMode}`,
      bannerTitle: `EMPLOYEE SALARY PAYSLIP — ${r.empName.toUpperCase()}`,
      alerts: [
        { label: 'Attendance Bonus', value: r.attendanceBonus > 0 ? 'ELIGIBLE' : 'N/A', tone: r.attendanceBonus > 0 ? 'green' : 'yellow' },
      ],
      kpis: [
        { label: 'NET PAYABLE:', value: `৳${r.netPayable.toLocaleString()}`, tone: 'cyan' },
        { label: 'Gross Salary', value: `৳${r.grossSalary.toLocaleString()}`, tone: 'green' },
        { label: 'Status', value: r.status, tone: r.status === 'Paid' ? 'green' : 'yellow' },
      ],
      columns: [
        { header: 'SL', align: 'center' },
        { header: 'SALARY COMPONENT / PARTICULARS', align: 'left' },
        { header: 'ATTENDANCE / NOTES', align: 'center' },
        { header: 'AMOUNT (BDT)', align: 'right' },
      ],
      rows: [
        { cells: [1, 'Basic Salary', `${r.presentDays} Present Days`, r.basicSalary.toLocaleString()] },
        { cells: [2, 'House Rent Allowance (50%)', r.department, r.houseRent.toLocaleString()] },
        { cells: [3, 'Medical + Conveyance + Food Allowance', 'Statutory Fixed', (r.medicalAllow + r.conveyanceAllow + r.foodAllow).toLocaleString()] },
        { cells: [4, 'Overtime Payment (2x Labor Law)', `${r.otHours} hrs`, `+${r.otAmount.toLocaleString()}`], cellTones: { 3: 'cyan' } },
        { cells: [5, 'Attendance (Hajira) Bonus', 'Zero Absent/Late', `+${r.attendanceBonus.toLocaleString()}`], cellTones: { 3: 'green' } },
        { cells: [6, 'Absent Deduction', `${r.absentDays} Day(s)`, `-${r.absentDeduction.toLocaleString()}`], rowTone: r.absentDays > 0 ? 'yellow' : 'normal' },
        { cells: ['TOTAL', 'NET PAYABLE SALARY', r.payMode, `৳${r.netPayable.toLocaleString()}`], rowTone: 'cyan' },
      ],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Monthly Salary Sheet &amp; Payslip Engine
            </h1>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-[#0b63f6]" />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Bangladesh Labor Law wage breakdown (Basic, House Rent, Medical, Food, 2x OT, Hajira Bonus) + Accounting Voucher posting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="month"
            value={monthKey}
            onChange={(e) => setMonthKey(e.target.value)}
            className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          />
          <MotionButton
            onClick={handleGenerate}
            disabled={working}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {working && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>Compute Salary Sheet</span>
          </MotionButton>
          <MotionButton
            onClick={() => downloadGarmentsExcel(buildSalarySheetReport(), `Salary-Sheet-${monthKey}`)}
            disabled={currentMonthRows.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00a854] px-3 py-2 text-xs font-bold text-white hover:bg-[#008f47] disabled:opacity-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Excel</span>
          </MotionButton>
          <MotionButton
            onClick={() => printGarmentsReport(buildSalarySheetReport())}
            disabled={currentMonthRows.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-3 py-2 text-xs font-bold text-white hover:bg-[#0952cc] disabled:opacity-50"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print</span>
          </MotionButton>
          <MotionButton
            onClick={handleDisburseToAccounting}
            disabled={working || currentMonthRows.length === 0 || allPaid}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-emerald-700 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{allPaid ? 'Disbursed to Accounting' : 'Disburse & Post Voucher'}</span>
          </MotionButton>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Employees in Run</div>
          <div className="mt-1 text-lg font-extrabold">{currentMonthRows.length}</div>
        </MotionCard>
        <MotionCard delay={0.04} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Overtime Pay (2x Rate)</div>
          <div className="mt-1 text-lg font-extrabold text-blue-600">৳{totalOt.toLocaleString()}</div>
        </MotionCard>
        <MotionCard delay={0.08} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Hajira (Attendance) Bonus</div>
          <div className="mt-1 text-lg font-extrabold text-emerald-600">৳{totalBonus.toLocaleString()}</div>
        </MotionCard>
        <MotionCard delay={0.12} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Total Net Payable</div>
          <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
            ৳{totalNet.toLocaleString()}
          </div>
        </MotionCard>
      </div>

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead>
            <tr className="border-b border-slate-200 bg-[#d8e6f8] font-bold text-[#0f172a] dark:border-slate-800 dark:bg-slate-800 dark:text-white">
              <th className="py-2.5 px-3">Emp Code</th>
              <th className="py-2.5 px-3">Employee</th>
              <th className="py-2.5 px-3 text-right">Gross</th>
              <th className="py-2.5 px-3 text-right">Basic</th>
              <th className="py-2.5 px-3 text-right">H.Rent</th>
              <th className="py-2.5 px-3 text-center">P / A / L</th>
              <th className="py-2.5 px-3 text-right">OT Pay</th>
              <th className="py-2.5 px-3 text-right">Bonus</th>
              <th className="py-2.5 px-3 text-right">Absent Ded.</th>
              <th className="py-2.5 px-3 text-right">Net Payable</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-3 text-center">Payslip</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {currentMonthRows.map((r, idx) => (
              <MotionTableRow key={r.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{r.empCode}</td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold text-slate-900 dark:text-white">{r.empName}</div>
                  <div className="text-[10px] text-slate-400">{r.department} &bull; {r.designation}</div>
                </td>
                <td className="py-2.5 px-3 text-right font-mono">৳{r.grossSalary.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-600">৳{r.basicSalary.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-600">৳{r.houseRent.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-center font-mono">
                  {r.presentDays} / <span className="text-rose-600">{r.absentDays}</span> / <span className="text-amber-600">{r.lateDays}</span>
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-blue-600">
                  ৳{r.otAmount.toLocaleString()} ({r.otHours}h)
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-emerald-600">৳{r.attendanceBonus.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-right font-mono text-rose-600">-৳{r.absentDeduction.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-right font-mono font-extrabold text-slate-900 dark:text-white">
                  ৳{r.netPayable.toLocaleString()}
                </td>
                <td className="py-2.5 px-3 text-center">
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      r.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {r.status}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-center">
                  <MotionButton
                    onClick={() => setSelectedSlip(r)}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[10px] font-semibold hover:border-blue-500 hover:text-[#0b63f6]"
                  >
                    <FileText className="h-3 w-3" />
                    <span>Slip</span>
                  </MotionButton>
                </td>
              </MotionTableRow>
            ))}
          </tbody>
        </table>
      </MotionCard>

      <AnimatedModal isOpen={Boolean(selectedSlip)} onClose={() => setSelectedSlip(null)} maxWidthClass="max-w-md">
        {selectedSlip && (
          <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Banknote className="h-5 w-5 text-[#0b63f6]" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Regards Fashion Ltd. — Payslip</h3>
                  <p className="text-[10px] text-slate-400">Wage Period: {selectedSlip.monthKey}</p>
                </div>
              </div>
              <span className="rounded bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-bold text-[#0b63f6]">
                {selectedSlip.empCode}
              </span>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Employee:</span>
                <span className="font-bold">{selectedSlip.empName} ({selectedSlip.designation})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Department / Pay Mode:</span>
                <span>{selectedSlip.department} &bull; {selectedSlip.payMode}</span>
              </div>

              <div className="my-2 border-t border-dashed pt-2 space-y-1">
                <div className="flex justify-between"><span>Basic Salary</span><span className="font-mono">৳{selectedSlip.basicSalary.toLocaleString()}</span></div>
                <div className="flex justify-between"><span>House Rent (50%)</span><span className="font-mono">৳{selectedSlip.houseRent.toLocaleString()}</span></div>
                <div className="flex justify-between"><span>Medical + Conveyance + Food</span><span className="font-mono">৳{(selectedSlip.medicalAllow + selectedSlip.conveyanceAllow + selectedSlip.foodAllow).toLocaleString()}</span></div>
                <div className="flex justify-between text-blue-600"><span>Overtime ({selectedSlip.otHours} hrs)</span><span className="font-mono">+৳{selectedSlip.otAmount.toLocaleString()}</span></div>
                <div className="flex justify-between text-emerald-600"><span>Attendance (Hajira) Bonus</span><span className="font-mono">+৳{selectedSlip.attendanceBonus.toLocaleString()}</span></div>
                <div className="flex justify-between text-rose-600"><span>Absent Deduction ({selectedSlip.absentDays}d)</span><span className="font-mono">-৳{selectedSlip.absentDeduction.toLocaleString()}</span></div>
              </div>

              <div className="flex justify-between border-t pt-2 text-sm font-extrabold text-slate-900 dark:text-white">
                <span>Net Payable Salary</span>
                <span>৳{selectedSlip.netPayable.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <MotionButton onClick={() => setSelectedSlip(null)} className="rounded-lg border px-3 py-1.5 text-xs font-semibold">
                Close
              </MotionButton>
              <MotionButton
                onClick={() => printSinglePayslip(selectedSlip)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-3.5 py-1.5 text-xs font-bold text-white"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Payslip</span>
              </MotionButton>
            </div>
          </div>
        )}
      </AnimatedModal>
    </div>
  );
}
