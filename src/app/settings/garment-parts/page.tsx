'use client';

import React, { useEffect, useState } from 'react';
import { Scissors, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api-client';

export default function GarmentPartsPage() {
  const [parts, setParts] = useState<any[]>([]);

  useEffect(() => {
    api
      .get<any[]>('/settings/garment-parts?limit=100')
      .then((res) => setParts(res.data || []))
      .catch(() => undefined);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Garment Parts Setup (11 Panels)</h1>
          <p className="text-xs text-slate-500">
            Anatomical garment components for cutting markers, knitting programs, and rib wastage calculations.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 font-semibold text-slate-600">
              <tr>
                <th className="py-2.5 px-3 text-center">#SL</th>
                <th className="py-2.5 px-3">Garment Part Name</th>
                <th className="py-2.5 px-3">Use Area</th>
                <th className="py-2.5 px-3 text-center">Consider As Rib</th>
                <th className="py-2.5 px-3 text-center">Knit Billing on Pcs</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {parts.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50">
                  <td className="py-2.5 px-3 text-center font-bold text-slate-500">{p.sortingOrder}</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-blue-600">{p.name}</td>
                  <td className="py-2.5 px-3">{p.useArea}</td>
                  <td className="py-2.5 px-3 text-center">
                    {p.considerAsRib ? (
                      <span className="rounded bg-blue-100 text-blue-700 px-2 py-0.5 text-[10px] font-bold">YES</span>
                    ) : (
                      <span className="text-slate-400">NO</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    {p.knitBillOnPcs ? (
                      <span className="rounded bg-emerald-100 text-emerald-700 px-2 py-0.5 text-[10px] font-bold">YES</span>
                    ) : (
                      <span className="text-slate-400">NO</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="inline-flex items-center rounded bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[10px] font-bold">
                      Active
                    </span>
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
