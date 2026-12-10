'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api, ApiClientError } from '@/lib/api-client';
import { MotionButton, MotionCard, MotionTableRow } from '@/components/MotionPrimitives';

export default function LeaveApprovalPage() {
  const [pendingApprovals, setPendingApprovals] = useState([
    {
      id: '1',
      empCode: 'EMP-00102',
      empName: 'Md. Al-Amin',
      dept: 'Sewing',
      line: 'Line-01',
      leaveType: 'Casual Leave (CL)',
      dates: '28-Nov-2026 to 29-Nov-2026 (2 Days)',
      balanceBefore: '8 Days',
      reason: 'Urgent family emergency',
      currentStage: 'Level 2 (In-Charge Review)',
      nextStage: 'Level 1 (Final Approver)',
    },
    {
      id: '2',
      empCode: 'EMP-00108',
      empName: 'Abdul Karim',
      dept: 'Cutting',
      line: 'Table-01',
      leaveType: 'Sick Leave (SL)',
      dates: '30-Nov-2026 (1 Day)',
      balanceBefore: '12 Days',
      reason: 'Doctor prescribed rest (prescription attached)',
      currentStage: 'Level 1 (Final Approver)',
      nextStage: 'Approved & Completed',
    },
  ]);

  const [isLoading, setIsLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<any[]>('/payroll/leaves?status=Pending&limit=100')
      .then((json) => {
        if (json.data) {
          const pending = json.data
            .filter((l: any) => l.status === 'Pending')
            .map((l: any) => ({
              id: l.id,
              empCode: l.empCode,
              empName: l.employee?.empName || 'Factory Employee',
              dept: l.employee?.department || 'Production',
              line: l.employee?.section || '-',
              leaveType: l.leaveType,
              dates: `${new Date(l.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} (${l.totalDays} Days)`,
              balanceBefore: '10 Days',
              reason: l.reason,
              currentStage: `Level ${l.currentLevel} Review`,
              nextStage: 'Level 1 Final Approver',
            }));
          setPendingApprovals(pending);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const handleApprove = async (id: string, empName: string) => {
    setErrorMsg(null);
    const previous = pendingApprovals;
    setPendingApprovals((prev) => prev.filter((p) => p.id !== id));
    try {
      await api.patch(`/payroll/leaves/${id}/action`, { status: 'Approved', finalApproved: true });
      setActionSuccess(`Leave approved successfully for ${empName}`);
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err) {
      setPendingApprovals(previous);
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to approve leave request.');
    }
  };

  const handleReject = async (id: string, empName: string) => {
    setErrorMsg(null);
    const previous = pendingApprovals;
    setPendingApprovals((prev) => prev.filter((p) => p.id !== id));
    try {
      await api.patch(`/payroll/leaves/${id}/action`, { status: 'Rejected', finalApproved: false });
      setActionSuccess(`Leave request rejected for ${empName}`);
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err) {
      setPendingApprovals(previous);
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to reject leave request.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Leave Approval Console</h1>
            <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-700 dark:bg-purple-950/60 dark:text-purple-300">
              Multi-Level Workflow
            </span>
            {isLoading && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                <Loader2 className="h-3 w-3 animate-spin text-purple-600" />
                <span>Syncing...</span>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Evaluate pending employee leave applications according to the factory reverse-numerical hierarchy (Level N down to Level 1).
          </p>
        </div>

        <AnimatePresence>
          {actionSuccess && (
            <motion.span
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              className="flex items-center space-x-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg dark:bg-emerald-950/50"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{actionSuccess}</span>
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        {errorMsg && (
          <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <th className="py-2.5 px-3">SL</th>
              <th className="py-2.5 px-3">Employee</th>
              <th className="py-2.5 px-3">Department &amp; Line</th>
              <th className="py-2.5 px-3">Leave Category</th>
              <th className="py-2.5 px-3">Dates &amp; Duration</th>
              <th className="py-2.5 px-3">Current Balance</th>
              <th className="py-2.5 px-3">Reason</th>
              <th className="py-2.5 px-3">Workflow Level</th>
              <th className="py-2.5 px-3 text-center">Action Decision</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {pendingApprovals.map((p, idx) => (
              <MotionTableRow key={p.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                <td className="py-2.5 px-3">
                  <div className="font-bold text-slate-900 dark:text-white">{p.empName}</div>
                  <div className="font-mono text-[10px] text-blue-600 dark:text-blue-400">{p.empCode}</div>
                </td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold text-slate-800 dark:text-slate-200">{p.dept}</div>
                  <div className="text-[10px] text-slate-400">{p.line}</div>
                </td>
                <td className="py-2.5 px-3 font-medium text-slate-700 dark:text-slate-300">{p.leaveType}</td>
                <td className="py-2.5 px-3 font-mono text-slate-500">{p.dates}</td>
                <td className="py-2.5 px-3 font-bold text-emerald-600">{p.balanceBefore}</td>
                <td className="py-2.5 px-3 text-slate-500 max-w-xs">{p.reason}</td>
                <td className="py-2.5 px-3">
                  <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    {p.currentStage}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-center">
                  <div className="flex items-center justify-center space-x-1.5">
                    <MotionButton
                      onClick={() => handleApprove(p.id, p.empName)}
                      className="rounded bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow hover:bg-emerald-700 transition"
                    >
                      Approve
                    </MotionButton>
                    <MotionButton
                      onClick={() => handleReject(p.id, p.empName)}
                      className="rounded border border-red-300 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950/40"
                    >
                      Reject
                    </MotionButton>
                  </div>
                </td>
              </MotionTableRow>
            ))}
          </tbody>
        </table>

        {pendingApprovals.length === 0 && (
          <div className="p-8 text-center text-xs text-slate-400">
            <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500 mb-2" />
            <span>All pending leave requests have been reviewed.</span>
          </div>
        )}
      </MotionCard>
    </div>
  );
}
