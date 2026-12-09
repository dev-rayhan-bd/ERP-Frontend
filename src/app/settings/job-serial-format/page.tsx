import { Settings, Save } from 'lucide-react';

export default function JobSerialFormatPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Job Serial Format Generator</h1>
          <p className="text-xs text-slate-500">
            System-wide automated numbering rule generator for Merchandising Job Numbers and Purchase Orders.
          </p>
        </div>
        <button className="inline-flex items-center space-x-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700">
          <Save className="h-4 w-4" />
          <span>Save Format Configuration</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 space-y-6 max-w-2xl">
        <div className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Company / Factory Unit</label>
            <select className="w-full h-8 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 font-medium">
              <option>Regards Fashion Ltd.</option>
              <option>REGARDS FASHION LTD.</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Pattern-1 (Year)</label>
              <select className="w-full h-8 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 font-medium">
                <option>YY (e.g. 26)</option>
                <option>YYYY (e.g. 2026)</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Pattern-2 (Buyer)</label>
              <select className="w-full h-8 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 font-medium">
                <option>Buyer Short Code (e.g. AU)</option>
                <option>Full Buyer Name</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Pattern-3 (Sequence)</label>
              <select className="w-full h-8 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 font-medium">
                <option>0001 (4 Digits)</option>
                <option>00001 (5 Digits)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Delimiter / Separator</label>
            <input
              type="text"
              defaultValue="-"
              className="w-full h-8 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 font-mono font-bold"
            />
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <input type="checkbox" id="sameForPo" defaultChecked className="rounded border-slate-300" />
            <label htmlFor="sameForPo" className="font-semibold text-slate-700 dark:text-slate-300">
              Same Format For Purchase Orders (POs)
            </label>
          </div>

          <div className="mt-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Generated Preview</span>
            <div className="text-lg font-mono font-black text-blue-600 mt-1">26-AU-0001</div>
          </div>
        </div>
      </div>
    </div>
  );
}
