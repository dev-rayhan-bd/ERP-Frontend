'use client';

import React, { useEffect, useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api-client';

export default function JobSerialFormatPage() {
  const [company, setCompany] = useState('Regards Fashion Ltd.');
  const [pattern1, setPattern1] = useState('YY');
  const [pattern2, setPattern2] = useState('Buyer');
  const [pattern3, setPattern3] = useState('0001');
  const [separator, setSeparator] = useState('-');
  const [sameForPo, setSameForPo] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api
      .get<Array<{
        company: string;
        pattern1: string;
        pattern2: string;
        pattern3: string;
        separator: string;
        sameForPo: boolean;
      }>>('/settings/job-serial-formats')
      .then((res) => {
        const latest = res.data?.[0];
        if (latest) {
          setCompany(latest.company);
          setPattern1(latest.pattern1);
          setPattern2(latest.pattern2);
          setPattern3(latest.pattern3);
          setSeparator(latest.separator);
          setSameForPo(latest.sameForPo);
        }
      })
      .catch(() => undefined);
  }, []);

  const handleSave = async () => {
    await api
      .post('/settings/job-serial-formats', {
        company,
        pattern1,
        pattern2,
        pattern3,
        separator,
        sameForPo,
      })
      .then(() => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      })
      .catch(() => undefined);
  };

  const previewYear = pattern1 === 'YYYY' ? '2026' : '26';
  const previewBuyer = pattern2 === 'Full' ? 'AURORA' : 'AU';
  const previewText = `${previewYear}${separator}${previewBuyer}${separator}${pattern3}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Job Serial Format Generator</h1>
          <p className="text-xs text-slate-500">
            System-wide automated numbering rule generator for Merchandising Job Numbers and Purchase Orders.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center space-x-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          {saved ? <CheckCircle2 className="h-4 w-4" /> : <Save className="h-4 w-4" />}
          <span>{saved ? 'Configuration Saved' : 'Save Format Configuration'}</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 space-y-6 max-w-2xl">
        <div className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Company / Factory Unit</label>
            <select
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full h-8 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 font-medium"
            >
              <option value="Regards Fashion Ltd.">Regards Fashion Ltd.</option>
              <option value="REGARDS FASHION LTD.">REGARDS FASHION LTD.</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Pattern-1 (Year)</label>
              <select
                value={pattern1}
                onChange={(e) => setPattern1(e.target.value)}
                className="w-full h-8 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 font-medium"
              >
                <option value="YY">YY (e.g. 26)</option>
                <option value="YYYY">YYYY (e.g. 2026)</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Pattern-2 (Buyer)</label>
              <select
                value={pattern2}
                onChange={(e) => setPattern2(e.target.value)}
                className="w-full h-8 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 font-medium"
              >
                <option value="Buyer">Buyer Short Code (e.g. AU)</option>
                <option value="Full">Full Buyer Name</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Pattern-3 (Sequence)</label>
              <select
                value={pattern3}
                onChange={(e) => setPattern3(e.target.value)}
                className="w-full h-8 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 font-medium"
              >
                <option value="0001">0001 (4 Digits)</option>
                <option value="00001">00001 (5 Digits)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Delimiter / Separator</label>
            <input
              type="text"
              value={separator}
              onChange={(e) => setSeparator(e.target.value)}
              className="w-full h-8 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 font-mono font-bold"
            />
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <input
              type="checkbox"
              id="sameForPo"
              checked={sameForPo}
              onChange={(e) => setSameForPo(e.target.checked)}
              className="rounded border-slate-300"
            />
            <label htmlFor="sameForPo" className="font-semibold text-slate-700 dark:text-slate-300">
              Same Format For Purchase Orders (POs)
            </label>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 mt-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Generated Preview</span>
            <p className="mt-1 font-mono text-base font-black text-blue-600">{previewText}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
