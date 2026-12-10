'use client';

import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { api, ApiClientError } from '@/lib/api-client';

export default function LeaveApplicationPage() {
  const [leaves, setLeaves] = useState([
    {
      id: '1',
      empCode: 'EMP-00102',
      empName: 'Md. Al-Amin',
      dept: 'Sewing',
      leaveType: 'Casual Leave (CL)',
      startDate: '28-Nov-2026',
      endDate: '29-Nov-2026',
      totalDays: 2,
      reason: 'Family urgent medical emergency',
      appliedBy: 'Self',
      status: 'Pending',
      level: 'Level 2 (In-Charge Review)',
    },
    {
      id: '2',
      empCode: 'EMP-00105',
      empName: 'Nasima Akter',
      dept: 'Finishing',
      leaveType: 'Earned Leave (EL)',
      startDate: '01-Dec-2026',
      endDate: '05-Dec-2026',
      totalDays: 5,
      reason: 'Annual earned leave encashment / travel',
      appliedBy: 'Proxy Line Supervisor',
      status: 'Approved',
      level: 'Level 1 Final Signoff',
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [empCode, setEmpCode] = useState('EMP-00102');
  const [leaveType, setLeaveType] = useState('Casual Leave (CL)');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-02');
  const [totalDays, setTotalDays] = useState(2);
  const [reason, setReason] = useState('');
  const [isProxy, setIsProxy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const mapLeave = (l: any) => ({
    id: l.id,
    empCode: l.empCode,
    empName: l.employee?.empName || 'Factory Employee',
    dept: l.employee?.department || 'Production',
    leaveType: l.leaveType,
    startDate: new Date(l.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    endDate: new Date(l.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    totalDays: l.totalDays,
    reason: l.reason,
    appliedBy: l.appliedBy || 'Self',
    status: l.status,
    level: l.finalApproved ? 'Level 1 Final Signoff' : `Level ${l.currentLevel} (In-Charge Review)`,
  });

  useEffect(() => {
    api
      .get<any[]>('/payroll/leaves?limit=100')
      .then((json) => {
        if (json.data && json.data.length > 0) setLeaves(json.data.map(mapLeave));
      })
      .catch(() => {});
  }, []);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    const tempId = Date.now().toString();
    const payload = {
      empCode,
      leaveType,
      startDate,
      endDate,
      totalDays: Number(totalDays),
      reason: reason || 'Personal Leave',
      appliedBy: isProxy ? 'Proxy Line Supervisor' : 'Self',
    };
    const newLeave = {
      id: tempId,
      empCode,
      empName: 'Factory Employee',
      dept: 'Production',
      leaveType,
      startDate,
      endDate,
      totalDays: Number(totalDays),
      reason: payload.reason,
      appliedBy: payload.appliedBy,
      status: 'Pending',
      level: 'Level 2 (In-Charge Review)',
    };
    setErrorMsg('');
    setLeaves((prev) => [newLeave, ...prev]);
    setIsModalOpen(false);
    setReason('');

    try {
      const json = await api.post<any>('/payroll/leaves', payload);
      if (json.data) {
        setLeaves((prev) => prev.map((l) => (l.id === tempId ? mapLeave(json.data) : l)));
      }
    } catch (err) {
      setLeaves((prev) => prev.filter((l) => l.id !== tempId));
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to submit leave application.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Leave Application & Entitlement</h1>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              Leave Engine
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Submit leave requests with auto-deduction against factory balances (CL, SL, and Earned Leave P/18 formula).
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Apply for Leave</span>
        </button>
      </div>

      {/* Leave Entitlement Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-500">Casual Leave (CL)</span>
            <span className="rounded bg-blue-100 text-blue-700 px-1.5 py-0.5 font-bold text-[10px]">10 Days / Yr</span>
          </div>
          <p className="mt-2 text-xl font-black text-slate-900 dark:text-white">8 Days Available</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-500">Sick Leave (SL)</span>
            <span className="rounded bg-emerald-100 text-emerald-700 px-1.5 py-0.5 font-bold text-[10px]">14 Days / Yr</span>
          </div>
          <p className="mt-2 text-xl font-black text-slate-900 dark:text-white">12 Days Available</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-500">Earned Leave (EL = P/18)</span>
            <span className="rounded bg-purple-100 text-purple-700 px-1.5 py-0.5 font-bold text-[10px]">Max 40 Accum</span>
          </div>
          <p className="mt-2 text-xl font-black text-purple-600 dark:text-purple-400">14.5 Days Earned</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        {errorMsg && (
          <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <th className="py-2.5 px-3">SL</th>
              <th className="py-2.5 px-3">Emp Code</th>
              <th className="py-2.5 px-3">Employee Name</th>
              <th className="py-2.5 px-3">Leave Type</th>
              <th className="py-2.5 px-3">Start & End Date</th>
              <th className="py-2.5 px-3 text-center">Days</th>
              <th className="py-2.5 px-3">Applicant Mode</th>
              <th className="py-2.5 px-3">Approval Stage</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {leaves.map((l, idx) => (
              <tr key={l.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                <td className="py-2.5 px-3 font-mono font-bold text-blue-600 dark:text-blue-400">{l.empCode}</td>
                <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">{l.empName}</td>
                <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">{l.leaveType}</td>
                <td className="py-2.5 px-3 font-mono text-slate-500">
                  {l.startDate} to {l.endDate}
                </td>
                <td className="py-2.5 px-3 text-center font-bold">{l.totalDays}d</td>
                <td className="py-2.5 px-3 text-slate-500">{l.appliedBy}</td>
                <td className="py-2.5 px-3 font-semibold text-indigo-600">{l.level}</td>
                <td className="py-2.5 px-3 text-center">
                  <span
                    className={`rounded px-2.5 py-0.5 text-[10px] font-bold ${
                      l.status === 'Approved'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {l.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b pb-2">Apply for Leave</h3>
            <form onSubmit={handleApply} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-medium">Employee Code</label>
                <input
                  type="text"
                  required
                  value={empCode}
                  onChange={(e) => setEmpCode(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium">Leave Category</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                >
                  <option value="Casual Leave (CL)">Casual Leave (CL)</option>
                  <option value="Sick Leave (SL)">Sick Leave (SL)</option>
                  <option value="Earned Leave (EL)">Earned Leave (EL)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium">Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium">End Date</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium">Duration (Days)</label>
                <input
                  type="number"
                  required
                  value={totalDays}
                  onChange={(e) => setTotalDays(Number(e.target.value))}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800 font-bold"
                />
              </div>
              <div>
                <label className="block font-medium">Reason</label>
                <textarea
                  placeholder="Reason for absence"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  rows={2}
                />
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="proxy"
                  checked={isProxy}
                  onChange={(e) => setIsProxy(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                <label htmlFor="proxy" className="font-medium text-slate-700 dark:text-slate-300">
                  Proxy Application (Supervisor applying for worker)
                </label>
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="rounded border px-3 py-1.5">
                  Cancel
                </button>
                <button type="submit" className="rounded bg-blue-600 px-3 py-1.5 font-bold text-white">
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
