'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, Plus, Clock, Briefcase, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api-client';

interface TourEntryItem {
  id: string;
  empCode: string;
  empName: string;
  type: string;
  date: string;
  timeSlot: string;
  destination: string;
  reason: string;
  status: string;
}

export default function ManualTourEntryPage() {
  const [tours, setTours] = useState<TourEntryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [empCode, setEmpCode] = useState('EMP-00101');
  const [type, setType] = useState('Factory Outside Duty');
  const [date, setDate] = useState('2026-11-28');
  const [timeSlot, setTimeSlot] = useState('10:00 AM - 01:00 PM');
  const [destination, setDestination] = useState('');
  const [reason, setReason] = useState('');

  const fetchTours = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.get<TourEntryItem[]>('/payroll/tour-entries?limit=100');
      setTours(res.data || []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load movement passes');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTours();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await api.post<TourEntryItem>('/payroll/tour-entries', {
        empCode,
        type,
        date,
        timeSlot,
        destination,
        reason,
      });
      setIsModalOpen(false);
      setDestination('');
      setReason('');
      await fetchTours();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to submit movement pass');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Manual Attendance & Factory Tour Entry</h1>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              Movement Slip
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Log official outside duties, mill visits, buyer meetings, and temporary gate passes.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>New Movement Pass</span>
        </button>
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
              <th className="py-2.5 px-3">Pass Type</th>
              <th className="py-2.5 px-3">Date & Time Slot</th>
              <th className="py-2.5 px-3">Destination</th>
              <th className="py-2.5 px-3">Purpose / Duty</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="py-6 text-center text-slate-400">
                  Loading movement passes...
                </td>
              </tr>
            ) : tours.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-6 text-center text-slate-400">
                  No movement passes found.
                </td>
              </tr>
            ) : (
              tours.map((t, idx) => (
              <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                <td className="py-2.5 px-3 font-mono font-bold text-blue-600 dark:text-blue-400">{t.empCode}</td>
                <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">{t.empName}</td>
                <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">{t.type}</td>
                <td className="py-2.5 px-3 font-mono text-slate-500">
                  {t.date} ({t.timeSlot})
                </td>
                <td className="py-2.5 px-3 font-bold text-purple-600 dark:text-purple-400">{t.destination}</td>
                <td className="py-2.5 px-3 text-slate-500 max-w-xs">{t.reason}</td>
                <td className="py-2.5 px-3 text-center">
                  <span
                    className={`rounded px-2.5 py-0.5 text-[10px] font-bold ${
                      t.status === 'Approved'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {t.status}
                  </span>
                </td>
              </tr>
            ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b pb-2">Create Movement Pass</h3>
            <form onSubmit={handleAdd} className="mt-4 space-y-3 text-xs">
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
                <label className="block font-medium">Duty Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                >
                  <option value="Factory Outside Duty">Factory Outside Duty</option>
                  <option value="Short Leave (Personal)">Short Leave (Personal)</option>
                  <option value="Buyer Head Office Meeting">Buyer Head Office Meeting</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium">Time Window</label>
                  <input
                    type="text"
                    required
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium">Destination</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dyeing Mill / Sourcing Hub"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium">Specific Purpose</label>
                <textarea
                  required
                  placeholder="Reason for leaving factory premises"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  rows={2}
                />
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="rounded border px-3 py-1.5">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="rounded bg-blue-600 px-3 py-1.5 font-bold text-white disabled:opacity-60">
                  {isSubmitting ? 'Saving...' : 'Issue Pass'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
