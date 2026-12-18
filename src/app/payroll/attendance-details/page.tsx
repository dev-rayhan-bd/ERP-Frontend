'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Search, Plus, Upload } from 'lucide-react';
import { api, ApiClientError } from '@/lib/api-client';

export default function AttendanceDetailsPage() {
  const [selectedDate, setSelectedDate] = useState('2026-11-27');
  const [selectedDept, setSelectedDept] = useState('All');
  const [searchCode, setSearchCode] = useState('');

  const [attendanceRecords, setAttendanceRecords] = useState([
    {
      id: '1',
      date: '27-Nov-2026',
      empCode: 'EMP-00101',
      empName: 'Md. Nazrul Islam',
      designation: 'Floor In-charge',
      department: 'Sewing',
      shift: 'General 8H',
      inTime: '07:55 AM',
      lateMin: 0,
      outTime: '05:05 PM',
      workingHours: 8.0,
      otHours: 1.0,
      earlyOut: false,
      status: 'P',
    },
    {
      id: '2',
      date: '27-Nov-2026',
      empCode: 'EMP-00102',
      empName: 'Md. Al-Amin',
      designation: 'Sewing Operator',
      department: 'Sewing',
      shift: 'General 8H',
      inTime: '08:15 AM',
      lateMin: 15,
      outTime: '07:00 PM',
      workingHours: 8.0,
      otHours: 2.5,
      earlyOut: false,
      status: 'L',
    },
    {
      id: '3',
      date: '27-Nov-2026',
      empCode: 'EMP-00105',
      empName: 'Nasima Akter',
      designation: 'Finishing Quality Inspector',
      department: 'Finishing',
      shift: 'General 8H',
      inTime: '07:58 AM',
      lateMin: 0,
      outTime: '05:00 PM',
      workingHours: 8.0,
      otHours: 0.0,
      earlyOut: false,
      status: 'P',
    },
    {
      id: '4',
      date: '27-Nov-2026',
      empCode: 'EMP-00108',
      empName: 'Abdul Karim',
      designation: 'Cutter Helper',
      department: 'Cutting',
      shift: 'General 8H',
      inTime: '-',
      lateMin: 0,
      outTime: '-',
      workingHours: 0.0,
      otHours: 0.0,
      earlyOut: false,
      status: 'A',
    },
  ]);

  const [isPunchOpen, setIsPunchOpen] = useState(false);
  const [punchEmpCode, setPunchEmpCode] = useState('EMP-00102');
  const [punchIn, setPunchIn] = useState('08:00 AM');
  const [punchOut, setPunchOut] = useState('06:00 PM');
  const [punchStatus, setPunchStatus] = useState('P');
  const [punchOt, setPunchOt] = useState(1.0);
  const [errorMsg, setErrorMsg] = useState('');

  const mapRecord = (r: any) => ({
    id: r.id,
    date: new Date(r.attendDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    empCode: r.empCode,
    empName: r.employee?.empName || r.empCode,
    designation: r.employee?.designation || 'Worker',
    department: r.employee?.department || 'Sewing',
    shift: r.shiftName || 'General 8H',
    inTime: r.inTime || '-',
    lateMin: Number(r.lateMinutes || 0),
    outTime: r.outTime || '-',
    workingHours: Number(r.workingHours || 0),
    otHours: Number(r.overtimeHours || 0),
    earlyOut: Boolean(r.earlyOut),
    status: r.status || 'P',
  });

  useEffect(() => {
    api
      .get<any[]>('/payroll/attendance?limit=100')
      .then((json) => {
        if (json.data && json.data.length > 0) setAttendanceRecords(json.data.map(mapRecord));
      })
      .catch(() => {});
  }, []);

  const handleLogPunch = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsPunchOpen(false);
    try {
      const json = await api.post<any>('/payroll/attendance', {
        empCode: punchEmpCode,
        attendDate: selectedDate,
        inTime: punchIn,
        outTime: punchOut,
        status: punchStatus,
        overtimeHours: Number(punchOt),
        workingHours: punchStatus === 'A' ? 0 : 8,
        lateMinutes: punchStatus === 'L' ? 15 : 0,
      });
      if (json.data) {
        setAttendanceRecords((prev) => [mapRecord(json.data), ...prev.filter((x) => x.empCode !== punchEmpCode)]);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to record attendance.');
    }
  };

  const bulkFileRef = useRef<HTMLInputElement>(null);
  const [bulkStatusMsg, setBulkStatusMsg] = useState('');
  const [isBulkImporting, setIsBulkImporting] = useState(false);

  const handleBulkCsvImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setBulkStatusMsg('');
    setIsBulkImporting(true);
    try {
      const text = await file.text();
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        throw new Error('CSV/TSV file must contain a header row and at least 1 data row.');
      }
      const sep = lines[0].includes('\t') ? '\t' : ',';
      const headers = lines[0].split(sep).map((h) => h.trim().toLowerCase());
      const records = lines.slice(1).map((line) => {
        const cols = line.split(sep).map((c) => c.trim());
        const get = (keys: string[], fallback = '') => {
          const idx = headers.findIndex((h) => keys.some((k) => h.includes(k)));
          return idx >= 0 && cols[idx] !== undefined ? cols[idx] : fallback;
        };
        const statusRaw = get(['status'], 'P').toUpperCase();
        const status = (['P', 'A', 'L', 'W', 'H'].includes(statusRaw) ? statusRaw : 'P') as
          | 'P'
          | 'A'
          | 'L'
          | 'W'
          | 'H';
        return {
          empCode: get(['empcode', 'emp_code', 'emp id', 'code'], cols[0] || ''),
          attendDate: get(['date', 'attenddate'], selectedDate) || selectedDate,
          inTime: get(['in', 'intime'], '08:00 AM'),
          outTime: get(['out', 'outtime'], '05:00 PM'),
          lateMinutes: Number(get(['late'], '0')) || 0,
          workingHours: Number(get(['work', 'workinghours'], status === 'A' ? '0' : '8')) || 0,
          overtimeHours: Number(get(['ot', 'overtime'], '0')) || 0,
          status,
          shiftName: get(['shift'], 'General 8H') || 'General 8H',
        };
      });

      const res = await api.post<{ importedCount: number; records: any[] }>(
        '/payroll/attendance/bulk',
        { records },
        { idempotencyKey: `att-bulk-${file.name}-${file.size}-${file.lastModified}` }
      );
      setBulkStatusMsg(`Successfully imported ${res.data?.importedCount ?? records.length} attendance rows.`);
      const refreshed = await api.get<any[]>('/payroll/attendance?limit=100');
      if (refreshed.data && refreshed.data.length > 0) {
        setAttendanceRecords(refreshed.data.map(mapRecord));
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Bulk attendance import failed.');
    } finally {
      setIsBulkImporting(false);
      if (bulkFileRef.current) bulkFileRef.current.value = '';
    }
  };

  const filtered = attendanceRecords.filter((rec) => {
    const matchDept = selectedDept === 'All' || rec.department === selectedDept;
    const matchCode =
      !searchCode.trim() ||
      rec.empCode.toLowerCase().includes(searchCode.toLowerCase()) ||
      rec.empName.toLowerCase().includes(searchCode.toLowerCase());
    return matchDept && matchCode;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Daily Attendance Details Timecard</h1>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              Biometric Punch Engine
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor real-time biometric card swipes, late arrival minutes, overtime hours, and floor punch status.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="All">All Departments</option>
            <option value="Sewing">Sewing</option>
            <option value="Cutting">Cutting</option>
            <option value="Finishing">Finishing</option>
          </select>
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search Emp ID / Name..."
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <input
            ref={bulkFileRef}
            type="file"
            accept=".csv,.tsv,.txt"
            className="hidden"
            onChange={handleBulkCsvImport}
          />
          <button
            type="button"
            disabled={isBulkImporting}
            onClick={() => bulkFileRef.current?.click()}
            className="flex items-center space-x-1 rounded-lg border border-emerald-600 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{isBulkImporting ? 'Importing...' : 'Excel/CSV Bulk Import'}</span>
          </button>
          <button
            onClick={() => setIsPunchOpen(true)}
            className="flex items-center space-x-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Log Punch</span>
          </button>
        </div>
      </div>

      {/* Attendance Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Rostered</span>
          <p className="mt-1 text-lg font-black text-slate-800 dark:text-slate-100">{attendanceRecords.length} Active</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Present Count (P)</span>
          <p className="mt-1 text-lg font-black text-emerald-600">
            {attendanceRecords.filter((r) => r.status === 'P' || r.status === 'L').length} Persons
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">Late Arrivals (L)</span>
          <p className="mt-1 text-lg font-black text-amber-600">
            {attendanceRecords.filter((r) => r.status === 'L').length} Persons
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-red-600">Absent Count (A)</span>
          <p className="mt-1 text-lg font-black text-red-600">
            {attendanceRecords.filter((r) => r.status === 'A').length} Persons
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">Total OT Accumulated</span>
          <p className="mt-1 text-lg font-black text-indigo-600">
            {attendanceRecords.reduce((acc, r) => acc + r.otHours, 0).toFixed(1)} Hours
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        {bulkStatusMsg && (
          <div className="mb-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
            {bulkStatusMsg}
          </div>
        )}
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
              <th className="py-2.5 px-3">Designation & Dept</th>
              <th className="py-2.5 px-3 font-mono">Shift</th>
              <th className="py-2.5 px-3 font-mono">In Time</th>
              <th className="py-2.5 px-3 text-center">Late (Min)</th>
              <th className="py-2.5 px-3 font-mono">Out Time</th>
              <th className="py-2.5 px-3 text-right">Work Hours</th>
              <th className="py-2.5 px-3 text-right font-bold text-indigo-600">OT (Hrs)</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((r, idx) => (
              <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                <td className="py-2.5 px-3 font-mono font-bold text-blue-600 dark:text-blue-400">{r.empCode}</td>
                <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">{r.empName}</td>
                <td className="py-2.5 px-3">
                  <div>{r.designation}</div>
                  <div className="text-[10px] text-slate-400">{r.department}</div>
                </td>
                <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{r.shift}</td>
                <td className="py-2.5 px-3 font-mono font-medium">{r.inTime}</td>
                <td className="py-2.5 px-3 text-center font-mono font-bold text-amber-600">
                  {r.lateMin > 0 ? `${r.lateMin}m` : '-'}
                </td>
                <td className="py-2.5 px-3 font-mono font-medium">{r.outTime}</td>
                <td className="py-2.5 px-3 text-right font-mono">{r.workingHours.toFixed(1)}h</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-indigo-600">{r.otHours.toFixed(1)}h</td>
                <td className="py-2.5 px-3 text-center">
                  <span
                    className={`rounded px-2.5 py-0.5 text-[10px] font-black ${
                      r.status === 'P'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : r.status === 'L'
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                    }`}
                  >
                    {r.status === 'P' ? 'PRESENT' : r.status === 'L' ? 'LATE' : 'ABSENT'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isPunchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Record Biometric Punch</h3>
            <form onSubmit={handleLogPunch} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Employee Code</label>
                <input
                  type="text"
                  required
                  value={punchEmpCode}
                  onChange={(e) => setPunchEmpCode(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">In Time</label>
                  <input
                    type="text"
                    value={punchIn}
                    onChange={(e) => setPunchIn(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Out Time</label>
                  <input
                    type="text"
                    value={punchOut}
                    onChange={(e) => setPunchOut(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Status</label>
                  <select
                    value={punchStatus}
                    onChange={(e) => setPunchStatus(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="P">Present (P)</option>
                    <option value="L">Late (L)</option>
                    <option value="A">Absent (A)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">OT Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    value={punchOt}
                    onChange={(e) => setPunchOt(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-3 border-t dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsPunchOpen(false)}
                  className="rounded-lg border px-4 py-1.5 font-semibold text-slate-600 dark:text-slate-400"
                >
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-blue-600 px-4 py-1.5 font-semibold text-white">
                  Save Punch to DB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
