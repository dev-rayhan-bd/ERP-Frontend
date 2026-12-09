import { AlertTriangle, Clock } from 'lucide-react';

export default function MissingDatesPage() {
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
              <tr className="hover:bg-slate-50/50">
                <td className="py-2.5 px-3 font-mono font-bold text-blue-600">PO-2026-00398</td>
                <td className="py-2.5 px-3">ZENITH APPAREL CO.</td>
                <td className="py-2.5 px-3 font-bold text-red-600">Bulk Yarn In-House Delivery</td>
                <td className="py-2.5 px-3 font-mono">12-Nov-2026</td>
                <td className="py-2.5 px-3 font-mono">30-Nov-2026</td>
                <td className="py-2.5 px-3 text-center font-black text-red-600 text-sm">+5 Days</td>
                <td className="py-2.5 px-3 text-center">
                  <button className="rounded bg-red-600 hover:bg-red-700 text-white px-2.5 py-1 text-[10px] font-bold">
                    Escalate to MD
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
