'use client';

import React, { useEffect, useState } from 'react';
import { Plus, X, Split } from 'lucide-react';
import { api } from '@/lib/api-client';

interface SetBreakdownRow {
  id?: string;
  parentStyle: string;
  buyer: string;
  componentStyle: string;
  componentColor: string;
  ratio: number;
}

export default function SetBreakdownClient() {
  const [sets, setSets] = useState<SetBreakdownRow[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchBreakdowns = () => {
    api
      .get<Array<{
        id: string;
        componentStyleNo: string;
        componentColor?: string | null;
        componentRatio: number;
        parentStyle?: { styleNo: string; buyer?: { name: string } };
      }>>('/merchandising/set-breakdowns')
      .then((res) => {
        const mapped: SetBreakdownRow[] = (res.data || []).map((r) => ({
          id: r.id,
          parentStyle: r.parentStyle?.styleNo || '-',
          buyer: r.parentStyle?.buyer?.name || '-',
          componentStyle: r.componentStyleNo,
          componentColor: r.componentColor || '-',
          ratio: r.componentRatio,
        }));
        setSets(mapped);
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchBreakdowns();
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [parentStyle, setParentStyle] = useState('SET-TRACK-01');
  const [buyer, setBuyer] = useState('ZENITH APPAREL CO.');
  const [componentStyle, setComponentStyle] = useState('TRACK-JACKET');
  const [componentColor, setComponentColor] = useState('BLACK');
  const [ratio, setRatio] = useState(1);

  const handleAddSet = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.post('/merchandising/set-breakdowns', {
        parentStyleNo: parentStyle,
        componentStyleNo: componentStyle,
        componentColor,
        componentRatio: Number(ratio),
      });
      setIsModalOpen(false);
      fetchBreakdowns();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save set breakdown');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Multi-Piece Set Breakdown Entry</h1>
          <p className="text-xs text-slate-500">
            Deconstruct multi-piece apparel sets (e.g. 2-Piece Pajama, Top + Bottom) into manufacturing component styles.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center space-x-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>New Set Breakdown</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-6 space-y-4">
        {errorMsg && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
              <tr>
                <th className="py-2.5 px-3">Parent Style No</th>
                <th className="py-2.5 px-3">Buyer</th>
                <th className="py-2.5 px-3">Component Style</th>
                <th className="py-2.5 px-3">Component Color</th>
                <th className="py-2.5 px-3 text-center">Ratio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sets.map((s, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="py-2.5 px-3 font-bold font-mono text-blue-600">{s.parentStyle}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{s.buyer}</td>
                  <td className="py-2.5 px-3 font-mono font-medium">{s.componentStyle}</td>
                  <td className="py-2.5 px-3">{s.componentColor}</td>
                  <td className="py-2.5 px-3 text-center font-bold text-indigo-600">{s.ratio}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Add Set Component Breakdown</h3>
              <button onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddSet} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Parent Style No</label>
                  <input
                    type="text"
                    value={parentStyle}
                    onChange={(e) => setParentStyle(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-mono font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Buyer</label>
                  <select
                    value={buyer}
                    onChange={(e) => setBuyer(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-2 font-medium"
                  >
                    <option>AURORA TEXTILES</option>
                    <option>ZENITH APPAREL CO.</option>
                    <option>VANGUARD FASHION LTD.</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Component Style</label>
                  <input
                    type="text"
                    value={componentStyle}
                    onChange={(e) => setComponentStyle(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-mono font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Colorway</label>
                  <input
                    type="text"
                    value={componentColor}
                    onChange={(e) => setComponentColor(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-bold"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Component Quantity Ratio</label>
                <input
                  type="number"
                  value={ratio}
                  onChange={(e) => setRatio(Number(e.target.value))}
                  className="w-full h-8 rounded border border-slate-300 px-3 font-bold text-indigo-600"
                  required
                />
              </div>
              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-blue-700"
                >
                  Save Component
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
