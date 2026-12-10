'use client';

import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { api, ApiClientError } from '@/lib/api-client';

export default function ApprovalGroupsPage() {
  const [groups, setGroups] = useState([
    {
      id: '1',
      groupName: 'Floor Leave Approval Hierarchy',
      factory: 'Regards Fashion Ltd.',
      approvalType: 'Leave Application',
      levels: [
        { level: 2, title: 'Floor Line In-charge (Reviewer)', user: 'RAFIQUL ISLAM (Production)' },
        { level: 1, title: 'Factory GM / Super Admin (Final Approver)', user: 'MD. NAIMUR RAHMAN' },
      ],
    },
    {
      id: '2',
      groupName: 'Manpower Requisition Workflow',
      factory: 'Regards Fashion Ltd.',
      approvalType: 'Manpower Requisition',
      levels: [
        { level: 3, title: 'Department Head (Recommendation)', user: 'KAMAL HOSSAIN (Planning)' },
        { level: 2, title: 'HR & Payroll Controller (Budget Verify)', user: 'TARIQUL HASAN (HR)' },
        { level: 1, title: 'Managing Director (Final Budget Lock)', user: 'MD. NAIMUR RAHMAN' },
      ],
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [approvalType, setApprovalType] = useState('Leave Application');
  const [levelsCount, setLevelsCount] = useState(2);
  const [errorMsg, setErrorMsg] = useState('');

  const mapGroup = (g: any) => ({
    id: g.id,
    groupName: g.groupName,
    factory: g.factoryName || 'Regards Fashion Ltd.',
    approvalType: g.approvalType,
    levels: (g.members || []).map((m: any) => ({
      level: m.levelNumber,
      title: m.userRole,
      user: m.username,
    })),
  });

  useEffect(() => {
    api
      .get<any[]>('/settings/approval-groups?limit=100')
      .then((json) => {
        if (json.data && json.data.length > 0) setGroups(json.data.map(mapGroup));
      })
      .catch(() => {});
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    const tempId = Date.now().toString();
    const payload = { groupName, approvalType, levelsCount };
    const newGroup = {
      id: tempId,
      groupName,
      factory: 'Regards Fashion Ltd.',
      approvalType,
      levels: [
        { level: 2, title: 'Level 2 Initial Reviewer', user: 'Assigned Supervisor' },
        { level: 1, title: 'Level 1 Final Signoff', user: 'MD. NAIMUR RAHMAN (Super Admin)' },
      ],
    };
    setErrorMsg('');
    setGroups((prev) => [newGroup, ...prev]);
    setGroupName('');
    setIsModalOpen(false);

    try {
      const json = await api.post<any>('/settings/approval-groups', {
        groupName,
        approvalType,
        levelsCount,
        members: [
          { levelNumber: 2, username: 'PLANNER', userRole: 'Level 2 Initial Reviewer' },
          { levelNumber: 1, username: 'SUPERADMIN', userRole: 'Level 1 Final Signoff' },
        ],
      });
      if (json.data) {
        setGroups((prev) => prev.map((g) => (g.id === tempId ? mapGroup(json.data) : g)));
      }
    } catch (err) {
      setGroups((prev) => prev.filter((g) => g.id !== tempId));
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to create approval group.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Multi-Level Approval Workflow Groups</h1>
            <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700 dark:bg-red-950/60 dark:text-red-300">
              Governance Engine
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure multi-tier document signoffs. <em>Reverse-numerical logic:</em> Approvals flow from Level N down to Level 1 (Final Approver).
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>New Approval Group</span>
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {groups.map((g) => (
          <div
            key={g.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{g.groupName}</h3>
                <span className="rounded bg-blue-50 text-blue-700 px-2 py-0.5 text-[10px] font-bold dark:bg-blue-950/60 dark:text-blue-300">
                  {g.approvalType}
                </span>
              </div>
              <span className="text-xs text-slate-400 font-mono">{g.levels.length} Tier Hierarchy</span>
            </div>

            {/* Visual Level Flow */}
            <div className="space-y-2.5">
              {g.levels.map((lvl, idx) => (
                <div
                  key={lvl.level}
                  className={`flex items-center justify-between rounded-lg border p-3 text-xs ${
                    lvl.level === 1
                      ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                      : 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full font-bold text-xs ${
                        lvl.level === 1
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                      }`}
                    >
                      L{lvl.level}
                    </span>
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">{lvl.title}</div>
                      <div className="text-[11px] text-slate-500">{lvl.user}</div>
                    </div>
                  </div>
                  {lvl.level === 1 && (
                    <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[9px] font-black dark:bg-emerald-900 dark:text-emerald-200">
                      FINAL APPROVER
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b pb-2">Create Approval Group</h3>
            <form onSubmit={handleCreate} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-medium">Group Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Commercial LC Approval Pipeline"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium">Approval Menu Type</label>
                <select
                  value={approvalType}
                  onChange={(e) => setApprovalType(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                >
                  <option value="Leave Application">Leave Application</option>
                  <option value="Manual Attendance">Manual Attendance & Movement</option>
                  <option value="Manpower Requisition">Manpower Requisition</option>
                  <option value="Fabric Work Order">Fabric Work Order</option>
                </select>
              </div>
              <div>
                <label className="block font-medium">Total Approval Tiers</label>
                <select
                  value={levelsCount}
                  onChange={(e) => setLevelsCount(Number(e.target.value))}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                >
                  <option value={2}>2 Levels (Supervisor -&gt; Final GM)</option>
                  <option value={3}>3 Levels (Section -&gt; Dept -&gt; Final GM)</option>
                </select>
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="rounded border px-3 py-1.5">
                  Cancel
                </button>
                <button type="submit" className="rounded bg-blue-600 px-3 py-1.5 font-bold text-white">
                  Save Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
