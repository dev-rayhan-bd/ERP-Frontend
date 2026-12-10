'use client';

import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { api, ApiClientError } from '@/lib/api-client';

export default function ManpowerBudgetPage() {
  const [budgets, setBudgets] = useState([
    { id: '1', unit: 'Regards Fashion Ltd.', category: 'Worker', department: 'Sewing', section: 'Sewing Line', line: 'Line-01', group: 'Sewing Operator', existing: 48, budget: 50 },
    { id: '2', unit: 'Regards Fashion Ltd.', category: 'Worker', department: 'Sewing', section: 'Sewing Line', line: 'Line-02', group: 'Sewing Operator', existing: 46, budget: 50 },
    { id: '3', unit: 'Regards Fashion Ltd.', category: 'Worker', department: 'Cutting', section: 'Spreading Table', line: 'Table-01', group: 'Cutter Man', existing: 12, budget: 12 },
    { id: '4', unit: 'Regards Fashion Ltd.', category: 'Worker', department: 'Finishing', section: 'Iron & Poly', line: 'Finishing Line-01', group: 'Iron Man', existing: 16, budget: 18 },
    { id: '5', unit: 'Regards Fashion Ltd.', category: 'Staff', department: 'Merchandising', section: 'Knit Team', line: '-', group: 'Merchandiser', existing: 6, budget: 8 },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [department, setDepartment] = useState('Sewing');
  const [section, setSection] = useState('Sewing Line');
  const [line, setLine] = useState('Line-03');
  const [group, setGroup] = useState('Sewing Operator');
  const [budget, setBudget] = useState(50);
  const [existing, setExisting] = useState(45);
  const [errorMsg, setErrorMsg] = useState('');

  const mapBudget = (b: any) => ({
    id: b.id,
    unit: b.unit || 'Regards Fashion Ltd.',
    category: b.empCategory || 'Worker',
    department: b.department,
    section: b.section,
    line: b.lineNumber || '-',
    group: b.designationGroup,
    existing: Number(b.existingManpower),
    budget: Number(b.budgetManpower),
  });

  useEffect(() => {
    api
      .get<any[]>('/payroll/manpower-budgets?limit=100')
      .then((json) => {
        if (json.data && json.data.length > 0) setBudgets(json.data.map(mapBudget));
      })
      .catch(() => {});
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const tempId = Date.now().toString();
    const payload = {
      unit: 'Regards Fashion Ltd.',
      category: 'Worker',
      department,
      section,
      line,
      group,
      existing: Number(existing),
      budget: Number(budget),
    };
    setErrorMsg('');
    setBudgets((prev) => [{ id: tempId, ...payload }, ...prev]);
    setIsModalOpen(false);

    try {
      const json = await api.post<any>('/payroll/manpower-budgets', {
        unit: payload.unit,
        empCategory: payload.category,
        department: payload.department,
        section: payload.section,
        lineNumber: payload.line,
        designationGroup: payload.group,
        existingManpower: payload.existing,
        budgetManpower: payload.budget,
      });
      if (json.data) {
        setBudgets((prev) => prev.map((b) => (b.id === tempId ? mapBudget(json.data) : b)));
      }
    } catch (err) {
      setBudgets((prev) => prev.filter((b) => b.id !== tempId));
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to save manpower budget.');
    }
  };

  const totalExisting = budgets.reduce((acc, b) => acc + b.existing, 0);
  const totalBudget = budgets.reduce((acc, b) => acc + b.budget, 0);
  const totalVariance = totalBudget - totalExisting;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Man Power Budget Lock Entry</h1>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              HR Master Budget
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Lock maximum factory headcount per line, section, and designation group to prevent unauthorized hiring.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>New Budget Lock</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Approved Budget</span>
          <p className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{totalBudget} Persons</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Existing Active Headcount</span>
          <p className="mt-1 text-2xl font-black text-blue-600 dark:text-blue-400">{totalExisting} Persons</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Allowed Hiring Headroom</span>
          <p className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">+{totalVariance} Requisitions</p>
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
              <th className="py-2.5 px-3">Unit</th>
              <th className="py-2.5 px-3">Category</th>
              <th className="py-2.5 px-3">Department</th>
              <th className="py-2.5 px-3">Section</th>
              <th className="py-2.5 px-3">Line</th>
              <th className="py-2.5 px-3">Designation Group</th>
              <th className="py-2.5 px-3 text-right">Existing Active</th>
              <th className="py-2.5 px-3 text-right">Budget Lock</th>
              <th className="py-2.5 px-3 text-center">Variance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {budgets.map((b, idx) => {
              const variance = b.budget - b.existing;
              return (
                <tr key={b.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                  <td className="py-2.5 px-3 font-medium">{b.unit}</td>
                  <td className="py-2.5 px-3 font-semibold text-blue-600">{b.category}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">{b.department}</td>
                  <td className="py-2.5 px-3">{b.section}</td>
                  <td className="py-2.5 px-3 font-mono">{b.line}</td>
                  <td className="py-2.5 px-3">{b.group}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold">{b.existing}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-black text-slate-900 dark:text-white">
                    {b.budget}
                  </td>
                  <td className="py-2.5 px-3 text-center font-bold">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] ${
                        variance === 0
                          ? 'bg-slate-100 text-slate-600'
                          : variance > 0
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {variance > 0 ? `+${variance}` : variance}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b pb-2">Set Manpower Budget Lock</h3>
            <form onSubmit={handleAdd} className="mt-4 space-y-3 text-xs">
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
                  <option value="Merchandising">Merchandising</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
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
                <div>
                  <label className="block font-medium">Line</label>
                  <input
                    type="text"
                    value={line}
                    onChange={(e) => setLine(e.target.value)}
                    className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium">Designation Group</label>
                <input
                  type="text"
                  required
                  value={group}
                  onChange={(e) => setGroup(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium">Existing Headcount</label>
                  <input
                    type="number"
                    value={existing}
                    onChange={(e) => setExisting(Number(e.target.value))}
                    className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium">Approved Budget Lock</label>
                  <input
                    type="number"
                    required
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800 font-bold"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="rounded border px-3 py-1.5">
                  Cancel
                </button>
                <button type="submit" className="rounded bg-blue-600 px-3 py-1.5 font-bold text-white">
                  Lock Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
