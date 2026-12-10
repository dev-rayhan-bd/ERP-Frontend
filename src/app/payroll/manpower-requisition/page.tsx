'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Building2 } from 'lucide-react';
import { api, ApiClientError } from '@/lib/api-client';

export default function ManpowerRequisitionPage() {
  const [requisitions, setRequisitions] = useState([
    {
      id: '1',
      reqNo: 'RFL-MPREQ-0000001',
      unit: 'Regards Fashion Ltd.',
      reqDate: '24-Nov-2026',
      department: 'Sewing',
      section: 'Sewing Line',
      line: 'Line-01',
      existing: 48,
      budget: 50,
      newRequired: 2,
      createdBy: 'KAMAL HOSSAIN (Planning)',
      approvedBy: 'MD. NAIMUR RAHMAN (Super Admin)',
      status: 'Approved',
    },
    {
      id: '2',
      reqNo: 'RFL-MPREQ-0000002',
      unit: 'Regards Fashion Ltd.',
      reqDate: '26-Nov-2026',
      department: 'Finishing',
      section: 'Iron & Packing',
      line: 'Finishing Line-01',
      existing: 16,
      budget: 18,
      newRequired: 2,
      createdBy: 'RAFIQUL ISLAM (Production)',
      approvedBy: 'Pending Level-1 Signoff',
      status: 'Pending',
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [department, setDepartment] = useState('Cutting');
  const [section, setSection] = useState('Spreading Table');
  const [line, setLine] = useState('Table-02');
  const [existing, setExisting] = useState(10);
  const [budget, setBudget] = useState(12);
  const [newRequired, setNewRequired] = useState(2);
  const [remarks, setRemarks] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const mapReq = (r: any) => ({
    id: r.id,
    reqNo: r.requisitionNo,
    unit: r.unit || 'Regards Fashion Ltd.',
    reqDate: new Date(r.requisitionDate || Date.now()).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    department: r.department,
    section: r.section,
    line: r.lineNumber || '-',
    existing: r.existingCount,
    budget: r.budgetCount,
    newRequired: r.requiredCount,
    createdBy: 'HR & Planning User',
    approvedBy: r.status === 'Approved' ? 'MD. NAIMUR RAHMAN (Super Admin)' : 'Pending Level-1 Signoff',
    status: r.status || 'Pending',
  });

  useEffect(() => {
    api
      .get<any[]>('/payroll/manpower-requisitions?limit=100')
      .then((json) => {
        if (json.data && json.data.length > 0) setRequisitions(json.data.map(mapReq));
      })
      .catch(() => {});
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const tempId = Date.now().toString();
    const nextSerial = `RFL-MPREQ-000000${requisitions.length + 1}`;
    const payload = {
      unit: 'Regards Fashion Ltd.',
      department,
      section,
      line,
      existing: Number(existing),
      budget: Number(budget),
      newRequired: Number(newRequired),
      remarks,
    };
    const newReq = {
      id: tempId,
      reqNo: nextSerial,
      unit: 'Regards Fashion Ltd.',
      reqDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      department,
      section,
      line,
      existing: Number(existing),
      budget: Number(budget),
      newRequired: Number(newRequired),
      createdBy: 'HR & Planning User',
      approvedBy: 'Level 2 Reviewer',
      status: 'Pending',
    };
    setErrorMsg('');
    setRequisitions((prev) => [newReq, ...prev]);
    setIsModalOpen(false);
    setRemarks('');

    try {
      const json = await api.post<any>('/payroll/manpower-requisitions', {
        requisitionNo: nextSerial,
        unit: payload.unit,
        department: payload.department,
        section: payload.section,
        lineNumber: payload.line,
        existingCount: payload.existing,
        budgetCount: payload.budget,
        requiredCount: payload.newRequired,
        remarks: payload.remarks,
      });
      if (json.data) {
        setRequisitions((prev) => prev.map((r) => (r.id === tempId ? mapReq(json.data) : r)));
      }
    } catch (err) {
      setRequisitions((prev) => prev.filter((r) => r.id !== tempId));
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to submit requisition.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Manpower Requisition</h1>
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              Recruitment Approval
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Submit formal factory staffing requests against locked department budgets with multi-level approval sign-off.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>New Requisition</span>
        </button>
      </div>

      {/* Organogram Validation Banner */}
      <div className="flex items-center space-x-2 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-300">
        <Building2 className="h-4 w-4 shrink-0 text-blue-600" />
        <span>
          <strong>Unit Organogram Policy Active:</strong> Factory units are validated by Line & Department capacity. Requisitions exceeding the budget cap are automatically flagged for Super Admin override.
        </span>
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
              <th className="py-2.5 px-3">Requisition No</th>
              <th className="py-2.5 px-3">Date</th>
              <th className="py-2.5 px-3">Department & Section</th>
              <th className="py-2.5 px-3 font-mono">Line</th>
              <th className="py-2.5 px-3 text-right">Existing</th>
              <th className="py-2.5 px-3 text-right">Budget</th>
              <th className="py-2.5 px-3 text-right font-bold text-blue-600">Req. New MP</th>
              <th className="py-2.5 px-3">Created By</th>
              <th className="py-2.5 px-3">Approved By</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {requisitions.map((r, idx) => (
              <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                <td className="py-2.5 px-3 font-mono font-bold text-blue-600 dark:text-blue-400">{r.reqNo}</td>
                <td className="py-2.5 px-3 font-mono text-slate-500">{r.reqDate}</td>
                <td className="py-2.5 px-3">
                  <div className="font-bold text-slate-800 dark:text-slate-200">{r.department}</div>
                  <div className="text-[11px] text-slate-400">{r.section}</div>
                </td>
                <td className="py-2.5 px-3 font-mono">{r.line}</td>
                <td className="py-2.5 px-3 text-right font-mono">{r.existing}</td>
                <td className="py-2.5 px-3 text-right font-mono font-semibold">{r.budget}</td>
                <td className="py-2.5 px-3 text-right font-mono font-black text-blue-600 text-sm">
                  +{r.newRequired}
                </td>
                <td className="py-2.5 px-3 text-slate-500">{r.createdBy}</td>
                <td className="py-2.5 px-3 text-slate-500">{r.approvedBy}</td>
                <td className="py-2.5 px-3 text-center">
                  <span
                    className={`rounded px-2.5 py-0.5 text-[10px] font-bold ${
                      r.status === 'Approved'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-200 bg-slate-50/50 font-bold dark:border-slate-800 dark:bg-slate-800/40">
              <td colSpan={7} className="py-2.5 px-3 text-right">
                Total Required Requisitions:
              </td>
              <td className="py-2.5 px-3 text-right font-mono text-blue-600 text-sm">
                +{requisitions.reduce((acc, r) => acc + r.newRequired, 0)} Pcs
              </td>
              <td colSpan={3}></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b pb-2">
              Create Manpower Requisition
            </h3>
            <form onSubmit={handleCreate} className="mt-4 space-y-3 text-xs">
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
                    <option value="Quality">Quality Assurance</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium">Section</label>
                  <input
                    type="text"
                    required
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium">Line / Table Location</label>
                <input
                  type="text"
                  required
                  value={line}
                  onChange={(e) => setLine(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-medium">Existing</label>
                  <input
                    type="number"
                    value={existing}
                    onChange={(e) => setExisting(Number(e.target.value))}
                    className="mt-1 w-full rounded border px-2 py-1.5 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium">Budget Cap</label>
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="mt-1 w-full rounded border px-2 py-1.5 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium text-blue-600 font-bold">New MP Req.</label>
                  <input
                    type="number"
                    required
                    value={newRequired}
                    onChange={(e) => setNewRequired(Number(e.target.value))}
                    className="mt-1 w-full rounded border border-blue-500 px-2 py-1.5 dark:bg-slate-800 font-bold text-blue-600"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium">Justification / Reason</label>
                <textarea
                  placeholder="e.g. Higher SMV order PU0481UOAY17 starting on Line 01"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  rows={2}
                />
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="rounded border px-3 py-1.5">
                  Cancel
                </button>
                <button type="submit" className="rounded bg-blue-600 px-3 py-1.5 font-bold text-white">
                  Submit Requisition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
