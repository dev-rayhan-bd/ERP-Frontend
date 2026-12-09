import { BarChart3, TrendingUp, Clock } from 'lucide-react';

export default function SewingEfficiencyReportPage() {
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
              <tr className="hover:bg-slate-50/50">
                <td className="py-2.5 px-3 font-mono font-bold text-blue-600">Line-01</td>
                <td className="py-2.5 px-3 font-bold">6.50 min</td>
                <td className="py-2.5 px-3 text-center">34 (28+6)</td>
                <td className="py-2.5 px-3 text-right">1,400</td>
                <td className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white">1,365</td>
                <td className="py-2.5 px-3 text-right">16,320</td>
                <td className="py-2.5 px-3 text-right font-semibold">8,872</td>
                <td className="py-2.5 px-3 text-right text-red-500">7,448</td>
                <td className="py-2.5 px-3 text-center">68.0%</td>
                <td className="py-2.5 px-3 text-center font-black text-emerald-600 text-sm">66.7%</td>
                <td className="py-2.5 px-3 text-right font-black text-emerald-600">$1,160.25</td>
              </tr>
              <tr className="hover:bg-slate-50/50">
                <td className="py-2.5 px-3 font-mono font-bold text-blue-600">Line-02</td>
                <td className="py-2.5 px-3 font-bold">5.20 min</td>
                <td className="py-2.5 px-3 text-center">30 (26+4)</td>
                <td className="py-2.5 px-3 text-right">1,680</td>
                <td className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white">1,690</td>
                <td className="py-2.5 px-3 text-right">14,400</td>
                <td className="py-2.5 px-3 text-right font-semibold">8,788</td>
                <td className="py-2.5 px-3 text-right text-red-500">5,612</td>
                <td className="py-2.5 px-3 text-center">70.0%</td>
                <td className="py-2.5 px-3 text-center font-black text-emerald-600 text-sm">70.4%</td>
                <td className="py-2.5 px-3 text-right font-black text-emerald-600">$1,352.00</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
