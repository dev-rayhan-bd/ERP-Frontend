'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Plus, Loader2, Upload } from 'lucide-react';
import { api, ApiClientError } from '@/lib/api-client';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';

export default function EmployeeDirectoryPage() {
  const [employees, setEmployees] = useState([
    {
      id: '1',
      empCode: 'EMP-00101',
      empName: 'Md. Nazrul Islam',
      designation: 'Floor In-charge',
      department: 'Sewing',
      section: 'Sewing Floor',
      category: 'Staff',
      grossSalary: 32000,
      joiningDate: '15-Jan-2022',
      proximityCard: 'CRD-88210',
      payMode: 'Bank Transfer (DBBL)',
      phone: '+880 1711 111111',
      status: 'Active',
      photoUrl: '',
    },
    {
      id: '2',
      empCode: 'EMP-00102',
      empName: 'Md. Al-Amin',
      designation: 'Senior Sewing Operator',
      department: 'Sewing',
      section: 'Line-01',
      category: 'Worker',
      grossSalary: 16500,
      joiningDate: '01-May-2023',
      proximityCard: 'CRD-88214',
      payMode: 'bKash / Mobile',
      phone: '+880 1722 222222',
      status: 'Active',
      photoUrl: '',
    },
    {
      id: '3',
      empCode: 'EMP-00105',
      empName: 'Nasima Akter',
      designation: 'Quality Inspector',
      department: 'Finishing',
      section: 'Packing Line',
      category: 'Worker',
      grossSalary: 18000,
      joiningDate: '10-Aug-2023',
      proximityCard: 'CRD-88220',
      payMode: 'Bank Transfer (DBBL)',
      phone: '+880 1733 333333',
      status: 'Active',
      photoUrl: '',
    },
  ]);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [empCode, setEmpCode] = useState('EMP-00118');
  const [empName, setEmpName] = useState('');
  const [designation, setDesignation] = useState('Sewing Operator');
  const [department, setDepartment] = useState('Sewing');
  const [section] = useState('Line-02');
  const [category, setCategory] = useState('Worker');
  const [grossSalary, setGrossSalary] = useState(16000);
  const [proximityCard, setProximityCard] = useState('CRD-88245');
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
        throw new Error('CSV/TSV file must have a header row and at least 1 employee row.');
      }
      const sep = lines[0].includes('\t') ? '\t' : ',';
      const headers = lines[0].split(sep).map((h) => h.trim().toLowerCase());
      const parsed = lines.slice(1).map((line) => {
        const cols = line.split(sep).map((c) => c.trim());
        const get = (keys: string[], fallback = '') => {
          const idx = headers.findIndex((h) => keys.some((k) => h.includes(k)));
          return idx >= 0 && cols[idx] !== undefined && cols[idx] !== '' ? cols[idx] : fallback;
        };
        return {
          empCode: get(['empcode', 'emp_code', 'emp id', 'code'], cols[0] || ''),
          empName: get(['empname', 'emp_name', 'name'], cols[1] || 'Employee'),
          designation: get(['designation', 'title', 'post'], 'Sewing Operator'),
          department: get(['department', 'dept'], 'Sewing'),
          section: get(['section', 'line'], 'General'),
          category: get(['category', 'type'], 'Worker'),
          grossSalary: Number(get(['salary', 'gross'], '15000')) || 15000,
          proximityCard: get(['rfid', 'proximity', 'card'], '') || undefined,
          payMode: get(['paymode', 'pay_mode', 'mode'], 'Bank'),
          phone: get(['phone', 'mobile'], '') || undefined,
          status: get(['status'], 'Active'),
        };
      });

      const res = await api.post<{ importedCount: number }>(
        '/payroll/employees/bulk',
        { employees: parsed },
        { idempotencyKey: `emp-bulk-${file.name}-${file.size}-${file.lastModified}` }
      );
      setBulkStatusMsg(`Successfully imported ${res.data?.importedCount ?? parsed.length} employees.`);
      const refreshed = await api.get<any[]>('/payroll/employees?limit=100');
      if (refreshed.data && refreshed.data.length > 0) {
        setEmployees(refreshed.data.map(formatEmp));
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Bulk employee import failed.');
    } finally {
      setIsBulkImporting(false);
      if (bulkFileRef.current) bulkFileRef.current.value = '';
    }
  };

  const formatEmp = (e: any) => ({
    id: e.id,
    empCode: e.empCode,
    empName: e.empName,
    designation: e.designation,
    department: e.department,
    section: e.section,
    category: e.category,
    grossSalary: Number(e.grossSalary),
    joiningDate: new Date(e.dateOfJoining || Date.now()).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    proximityCard: e.proximityCard || '-',
    payMode: e.payMode || 'Bank Transfer (DBBL)',
    phone: e.phone || '+880 1700 000000',
    status: e.status || 'Active',
    photoUrl: e.photoUrl || '',
  });

  useEffect(() => {
    api
      .get<any[]>('/payroll/employees?limit=100')
      .then((json) => {
        if (json.data && json.data.length > 0) setEmployees(json.data.map(formatEmp));
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim()) return;
    const tempId = Date.now().toString();
    const payload = {
      empCode,
      empName,
      designation,
      department,
      section,
      category,
      grossSalary: Number(grossSalary),
      proximityCard,
    };
    const newEmp = {
      id: tempId,
      ...payload,
      joiningDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      payMode: 'Bank Transfer (DBBL)',
      phone: '+880 1700 000000',
      status: 'Active',
      photoUrl: '',
    };
    setErrorMsg('');
    setEmployees((prev) => [newEmp, ...prev]);
    setIsModalOpen(false);
    setEmpName('');

    try {
      const json = await api.post<any>('/payroll/employees', payload);
      if (json.data) {
        setEmployees((prev) => prev.map((item) => (item.id === tempId ? formatEmp(json.data) : item)));
      }
    } catch (err) {
      setEmployees((prev) => prev.filter((item) => item.id !== tempId));
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to create employee.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Employee Master Directory</h1>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              HR Database
            </span>
            {isLoading && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                <Loader2 className="h-3 w-3 animate-spin text-blue-600" />
                <span>Syncing...</span>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage worker service books, proximity RFID cards, salary structures, and department deployments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={bulkFileRef}
            type="file"
            accept=".csv,.tsv,.txt"
            className="hidden"
            onChange={handleBulkCsvImport}
          />
          <MotionButton
            type="button"
            disabled={isBulkImporting}
            onClick={() => bulkFileRef.current?.click()}
            className="flex items-center space-x-1.5 rounded-lg border border-emerald-600 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{isBulkImporting ? 'Importing...' : 'CSV Bulk Import'}</span>
          </MotionButton>
          <MotionButton
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Add Employee</span>
          </MotionButton>
        </div>
      </div>

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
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
              <th className="py-2.5 px-3">Emp ID</th>
              <th className="py-2.5 px-3">Employee Name</th>
              <th className="py-2.5 px-3">Designation &amp; Department</th>
              <th className="py-2.5 px-3">Category</th>
              <th className="py-2.5 px-3 font-mono">Proximity Card</th>
              <th className="py-2.5 px-3 text-right">Gross Salary</th>
              <th className="py-2.5 px-3">Pay Mode</th>
              <th className="py-2.5 px-3">Joining Date</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {employees.map((e, idx) => (
              <MotionTableRow key={e.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                <td className="py-2.5 px-3 font-mono font-bold text-blue-600 dark:text-blue-400">{e.empCode}</td>
                <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">
                  <div className="flex items-center gap-2.5">
                    {e.photoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={e.photoUrl}
                        alt={e.empName}
                        className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                      />
                    ) : (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                        {e.empName.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <span>{e.empName}</span>
                  </div>
                </td>
                <td className="py-2.5 px-3">
                  <div>{e.designation}</div>
                  <div className="text-[10px] text-slate-400">
                    {e.department} &bull; {e.section}
                  </div>
                </td>
                <td className="py-2.5 px-3 font-medium text-slate-600 dark:text-slate-300">{e.category}</td>
                <td className="py-2.5 px-3 font-mono text-purple-600">{e.proximityCard}</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold">৳{e.grossSalary.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-slate-500">{e.payMode}</td>
                <td className="py-2.5 px-3 font-mono text-slate-500">{e.joiningDate}</td>
                <td className="py-2.5 px-3 text-center">
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {e.status}
                  </span>
                </td>
              </MotionTableRow>
            ))}
          </tbody>
        </table>
      </MotionCard>

      <AnimatedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-md">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b pb-2">
            Add New Employee Profile
          </h3>
          <form onSubmit={handleCreate} className="mt-4 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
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
                <label className="block font-medium">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                >
                  <option value="Worker">Worker</option>
                  <option value="Staff">Staff</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-medium">Employee Full Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Md. Shahidul Islam"
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium">Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                >
                  <option value="Sewing">Sewing</option>
                  <option value="Cutting">Cutting</option>
                  <option value="Finishing">Finishing</option>
                  <option value="Quality">Quality</option>
                </select>
              </div>
              <div>
                <label className="block font-medium">Designation</label>
                <input
                  type="text"
                  required
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium">Gross Salary (৳)</label>
                <input
                  type="number"
                  required
                  value={grossSalary}
                  onChange={(e) => setGrossSalary(Number(e.target.value))}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800 font-bold"
                />
              </div>
              <div>
                <label className="block font-medium">Proximity RFID Card</label>
                <input
                  type="text"
                  value={proximityCard}
                  onChange={(e) => setProximityCard(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-3">
              <MotionButton type="button" onClick={() => setIsModalOpen(false)} className="rounded border px-3 py-1.5">
                Cancel
              </MotionButton>
              <MotionButton type="submit" className="rounded bg-blue-600 px-3 py-1.5 font-bold text-white">
                Save Employee
              </MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>
    </div>
  );
}
