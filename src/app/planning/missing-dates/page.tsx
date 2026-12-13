'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { api } from '@/lib/api-client';

interface OverdueMilestone {
  id: string;
  poNo: string;
  buyerName: string;
  taskName: string;
  planDate: string;
  shipmentDate: string;
  delayDays: number;
  escalatedToMd: boolean;
}

export default function MissingDatesPage() {
  const [rows, setRows] = useState<OverdueMilestone[]>([
    {
      id: 'demo-1',
      poNo: 'PO-2026-00398',
      buyerName: 'ZENITH APPAREL CO.',
      taskName: 'Bulk Yarn In-House Delivery',
      planDate: '2026-11-12',
      shipmentDate: '2026-11-30',
      delayDays: 5,
      escalatedToMd: false,
    },
  ]);

  useEffect(() => {
    api
      .get<OverdueMilestone[]>('/planning/missing-dates?limit=100')
      .then((res) => {
        if (res.data && res.data.length > 0) setRows(res.data);
      })
      .catch(() => undefined);
  }, []);

  const handleEscalate = async (id: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, escalatedToMd: true } : r)));
    if (!id.startsWith('demo-')) {
      await api.post(`/planning/tna/${id}/escalate`, {}).catch(() => undefined);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Missing Actual Date Delay Engine</h1>
          <p className="text-xs text-slate-500">
            Automated exception engine: Identifies milestones where Actual Date is missing and Plan Date has passed.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-red-200 dark:border-red-900 bg-white dark:bg-slate-900 shadow-sm p-6 space-y-4">
        <div className="flex items-center space-x-2 text-red-600 dark:text-red-400">
          <AlertTriangle className="h-5 w-5" />
          <h2 className="text-sm font-bold">Critical Overdue Milestones Triggering Shipment Delays</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-red-50/50 dark:bg-red-950/20 font-semibold text-slate-700">
              <tr>
                <th className="py-2.5 px-3">Job / PO No</th>
                <th className="py-2.5 px-3">Buyer</th>
                <th className="py-2.5 px-3">Overdue Milestone Task</th>
                <th className="py-2.5 px-3">Plan Date</th>
                <th className="py-2.5 px-3">Shipment Date</th>
                <th className="py-2.5 px-3 text-center text-red-600 font-bold">Delay (Days)</th>
                <th className="py-2.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/50">
                  <td className="py-2.5 px-3 font-mono font-bold text-blue-600">{r.poNo}</td>
                  <td className="py-2.5 px-3">{r.buyerName}</td>
                  <td className="py-2.5 px-3 font-bold text-red-600">{r.taskName}</td>
                  <td className="py-2.5 px-3 font-mono">{new Date(r.planDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  <td className="py-2.5 px-3 font-mono">{new Date(r.shipmentDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  <td className="py-2.5 px-3 text-center font-black text-red-600 text-sm">+{r.delayDays} Days</td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      type="button"
                      disabled={r.escalatedToMd}
                      onClick={() => handleEscalate(r.id)}
                      className="rounded bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-2.5 py-1 text-[10px] font-bold"
                    >
                      {r.escalatedToMd ? 'Escalated to MD' : 'Escalate to MD'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
