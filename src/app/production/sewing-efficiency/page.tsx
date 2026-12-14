'use client';

import React, { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Clock } from 'lucide-react';
import { api } from '@/lib/api-client';

interface EfficiencyRow {
  id: string;
  line: string;
  avgSmv: number;
  manpower: string;
  targetQty: number;
  actualOutput: number;
  availMin: number;
  earnMin: number;
  lostMin: number;
  targetEffiPct: number;
  achievedEffiPct: number;
  cmEarned: number;
}

export default function SewingEfficiencyReportPage() {
  const [rows, setRows] = useState<EfficiencyRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<EfficiencyRow[]>('/production/efficiency')
      .then((res) => setRows(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Sewing Line Efficiency Report</h1>
          <p className="text-xs text-slate-500">
            Available Minutes vs. Earned Minutes, Line Performance Index %, and CM Revenue realization.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200">
              <tr>
                <th className="py-2.5 px-3">Line</th>
                <th className="py-2.5 px-3">Avg SMV</th>
                <th className="py-2.5 px-3 text-center">Manpower (OP+HP)</th>
                <th className="py-2.5 px-3 text-right">Target Qty</th>
                <th className="py-2.5 px-3 text-right">Actual Output</th>
                <th className="py-2.5 px-3 text-right">Avail Min</th>
                <th className="py-2.5 px-3 text-right">Earn Min</th>
                <th className="py-2.5 px-3 text-right">Lost Min</th>
                <th className="py-2.5 px-3 text-center">Tgt Effi %</th>
                <th className="py-2.5 px-3 text-center font-bold text-blue-600">Achieved Effi %</th>
                <th className="py-2.5 px-3 text-right font-bold text-emerald-600">CM Earned ($)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={11} className="py-6 text-center text-slate-400">
                    Computing line efficiency...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-6 text-center text-slate-400">
                    No sewing targets recorded yet.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 font-mono font-bold text-blue-600">{r.line}</td>
                    <td className="py-2.5 px-3 font-bold">{r.avgSmv.toFixed(2)} min</td>
                    <td className="py-2.5 px-3 text-center">{r.manpower}</td>
                    <td className="py-2.5 px-3 text-right">{r.targetQty.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white">
                      {r.actualOutput.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right">{r.availMin.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right font-semibold">{r.earnMin.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right text-red-500">{r.lostMin.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-center">{r.targetEffiPct.toFixed(1)}%</td>
                    <td className="py-2.5 px-3 text-center font-black text-emerald-600 text-sm">
                      {r.achievedEffiPct.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-black text-emerald-600">
                      ${r.cmEarned.toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
