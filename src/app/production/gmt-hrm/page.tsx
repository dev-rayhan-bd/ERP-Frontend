'use client';

import React, { useEffect, useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle,
  Scissors,
  ArrowRight,
} from 'lucide-react';
import { api } from '@/lib/api-client';

interface GmtHrmEmployee {
  id: string;
  empCode: string;
  empName: string;
  hrDesignation: string;
  hrDepartment: string;
  hrGrade: string;
  salary: number;
  assignedFloor: string;
  assignedLine: string;
  isContractual: boolean;
  skillLevel: string;
  status: string;
}

export default function GmtHrmBridgePage() {
  const [employees, setEmployees] = useState<GmtHrmEmployee[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchRoster = () => {
    api
      .get<Array<{
        id: string;
        empCode: string;
        empName: string;
        designation: string;
        floorName: string;
        lineNo: string;
        operationSkill: string;
        employmentType: string;
        grossSalary: number;
        status: string;
      }>>('/production/gmt-hrm?limit=100')
      .then((res) => {
        setEmployees(
          (res.data || []).map((r) => ({
            id: r.id,
            empCode: r.empCode,
            empName: r.empName,
            hrDesignation: r.designation,
            hrDepartment: r.lineNo.includes('Finishing') ? 'Finishing' : 'Sewing',
            hrGrade: 'Grade-4',
            salary: Number(r.grossSalary || 0),
            assignedFloor: r.floorName,
            assignedLine: r.lineNo,
            isContractual: r.employmentType === 'Contractual',
            skillLevel: r.operationSkill,
            status: r.status,
          }))
        );
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchRoster();
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [empCode, setEmpCode] = useState('EMP-00114');
  const [empName, setEmpName] = useState('Fatema Begum');
  const [assignedFloor, setAssignedFloor] = useState('Floor-01');
  const [assignedLine, setAssignedLine] = useState('Line-02');
  const [skillLevel, setSkillLevel] = useState('Flatlock Operator');
  const [isContractual, setIsContractual] = useState(false);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.post('/production/gmt-hrm', {
        empCode,
        empName,
        designation: skillLevel,
        floorName: assignedFloor,
        lineNo: assignedLine,
        operationSkill: skillLevel,
        employmentType: isContractual ? 'Contractual' : 'Permanent',
        grossSalary: 16000,
        status: 'Active on Line',
      });
      setIsModalOpen(false);
      fetchRoster();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to assign employee');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              GMT Production & Payroll Employee Bridge
            </h1>
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              Floor HR Link
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Bind master Payroll HR profiles directly to floor lines, operation SMV balancing, and contractual rosters.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Assign Employee to Line</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <th className="py-2.5 px-3">SL</th>
              <th className="py-2.5 px-3">Emp Code</th>
              <th className="py-2.5 px-3">Employee Name</th>
              <th className="py-2.5 px-3">HR Designation</th>
              <th className="py-2.5 px-3">Assigned Floor</th>
              <th className="py-2.5 px-3">Assigned Line</th>
              <th className="py-2.5 px-3">Operation / Skill</th>
              <th className="py-2.5 px-3 text-center">Employment Type</th>
              <th className="py-2.5 px-3 text-right">Gross Salary</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {employees.map((emp, idx) => (
              <tr key={emp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                <td className="py-2.5 px-3 font-mono font-bold text-blue-600 dark:text-blue-400">{emp.empCode}</td>
                <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-100">{emp.empName}</td>
                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{emp.hrDesignation}</td>
                <td className="py-2.5 px-3">{emp.assignedFloor}</td>
                <td className="py-2.5 px-3 font-bold text-slate-700 dark:text-slate-200">{emp.assignedLine}</td>
                <td className="py-2.5 px-3 text-purple-600 dark:text-purple-400 font-medium">{emp.skillLevel}</td>
                <td className="py-2.5 px-3 text-center">
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      emp.isContractual
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    }`}
                  >
                    {emp.isContractual ? 'Contractual' : 'Permanent'}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right font-mono">৳{emp.salary.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-center">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>{emp.status}</span>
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
            <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b pb-2">
              Assign Payroll Worker to Production Line
            </h3>
            <form onSubmit={handleAssign} className="mt-4 space-y-3 text-xs">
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
                <label className="block font-medium">Employee Name</label>
                <input
                  type="text"
                  required
                  value={empName}
                  onChange={(e) => setEmpName(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium">Floor</label>
                  <select
                    value={assignedFloor}
                    onChange={(e) => setAssignedFloor(e.target.value)}
                    className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  >
                    <option value="Floor-01">Floor-01</option>
                    <option value="Floor-02">Floor-02</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium">Line</label>
                  <select
                    value={assignedLine}
                    onChange={(e) => setAssignedLine(e.target.value)}
                    className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  >
                    <option value="Line-01">Line-01</option>
                    <option value="Line-02">Line-02</option>
                    <option value="Finishing Line-01">Finishing Line-01</option>
                    <option value="Finishing Line-02">Finishing Line-02</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium">Floor Skill / Machine Operation</label>
                <input
                  type="text"
                  required
                  value={skillLevel}
                  onChange={(e) => setSkillLevel(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="contractual"
                  checked={isContractual}
                  onChange={(e) => setIsContractual(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                <label htmlFor="contractual" className="font-medium">
                  Contractual / Daily Basis Worker
                </label>
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded border px-3 py-1.5"
                >
                  Cancel
                </button>
                <button type="submit" className="rounded bg-blue-600 px-3 py-1.5 font-bold text-white">
                  Save Line Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
