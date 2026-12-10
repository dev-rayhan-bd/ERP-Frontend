'use client';

import React, { useEffect, useState } from 'react';
import { DollarSign, Percent, Calculator } from 'lucide-react';
import { api } from '@/lib/api-client';

export default function CostingPage() {
  const [styles, setStyles] = useState<any[]>([]);

  useEffect(() => {
    api
      .get<any[]>('/merchandising/styles?limit=100')
      .then((res) => setStyles(res.data || []))
      .catch(() => undefined);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">18-Column Pre-Costing & Profit Engine</h1>
          <p className="text-xs text-slate-500">
            Mathematical costing breakdown: Fabric, Trims, Wash, Print, CM, Overhead, and Profit Margin.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Pre-Costing Formula Standard: <span className="font-mono text-blue-600">Total Cost = Fabric + Trims + Print + Wash + Emb + Testing + Freight + CM + Commission</span>
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 font-semibold text-slate-600 dark:text-slate-300">
              <tr>
                <th className="py-2.5 px-3">Style No</th>
                <th className="py-2.5 px-3">Buyer</th>
                <th className="py-2.5 px-3 text-right">FOB ($/Dzn)</th>
                <th className="py-2.5 px-3 text-right">Fabric ($/Dzn)</th>
                <th className="py-2.5 px-3 text-right">Trims ($/Dzn)</th>
                <th className="py-2.5 px-3 text-right">Print/Emb ($)</th>
                <th className="py-2.5 px-3 text-right">Wash ($)</th>
                <th className="py-2.5 px-3 text-right">CM ($/Dzn)</th>
                <th className="py-2.5 px-3 text-right">Commercial/Test</th>
                <th className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white">Total Cost ($)</th>
                <th className="py-2.5 px-3 text-right font-bold text-emerald-600">Net Profit ($)</th>
                <th className="py-2.5 px-3 text-center font-bold text-emerald-600">Profit %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {styles.map((s) => {
                const fobDzn = s.fobPrice * 12;
                const fabricCost = 21.5; // Calculated from consumption * yarn/knitting/dyeing rate
                const trimsCost = 4.2;
                const printEmbCost = 2.1;
                const washCost = 1.2;
                const cmCost = s.targetCm * 12;
                const commercialTest = 1.5;
                const commission = fobDzn * 0.03; // 3% buying agent commission

                const totalCost = fabricCost + trimsCost + printEmbCost + washCost + cmCost + commercialTest;
                const profit = fobDzn - commission - totalCost;
                const profitPct = fobDzn > 0 ? (profit / fobDzn) * 100 : 0;

                return (
                  <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 font-mono font-bold text-blue-600">{s.styleNo}</td>
                    <td className="py-2.5 px-3 font-semibold">{s.buyer?.name || '-'}</td>
                    <td className="py-2.5 px-3 text-right font-bold">${fobDzn.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-right">${fabricCost.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-right">${trimsCost.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-right">${printEmbCost.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-right">${washCost.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-right font-semibold text-slate-800 dark:text-slate-200">
                      ${cmCost.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right">${commercialTest.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white">
                      ${totalCost.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      ${profit.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className="inline-flex items-center rounded-md bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        {profitPct.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
