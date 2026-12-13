'use client';

import React, { useEffect, useState } from 'react';
import { Ruler, Plus } from 'lucide-react';
import { api } from '@/lib/api-client';

export default function SizeLibraryPage() {
  const [sizes, setSizes] = useState([
    { id: '1', buyer: 'AURORA TEXTILES', sizeName: 'S', displayName: 'Small (36-38)', sortingNo: 1, inseam: 'Regular', status: 'Active' },
    { id: '2', buyer: 'AURORA TEXTILES', sizeName: 'M', displayName: 'Medium (38-40)', sortingNo: 2, inseam: 'Regular', status: 'Active' },
    { id: '3', buyer: 'AURORA TEXTILES', sizeName: 'L', displayName: 'Large (40-42)', sortingNo: 3, inseam: 'Regular', status: 'Active' },
    { id: '4', buyer: 'AURORA TEXTILES', sizeName: 'XL', displayName: 'Extra Large (42-44)', sortingNo: 4, inseam: 'Regular', status: 'Active' },
    { id: '5', buyer: 'NORDIC APPAREL GROUP', sizeName: 'XXL', displayName: 'Double XL', sortingNo: 5, inseam: '32L', status: 'Active' },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [buyer, setBuyer] = useState('AURORA TEXTILES');
  const [sizeName, setSizeName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [sortingNo, setSortingNo] = useState(6);
  const [inseam, setInseam] = useState('Regular');

  useEffect(() => {
    api
      .get<Array<{
        id: string;
        buyerName: string;
        sizeCode: string;
        displayLabel: string;
        sortOrder: number;
        inseamOption: string;
        isActive: boolean;
      }>>('/merchandising/sizes?limit=100')
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setSizes(
            res.data.map((s) => ({
              id: s.id,
              buyer: s.buyerName,
              sizeName: s.sizeCode,
              displayName: s.displayLabel,
              sortingNo: s.sortOrder,
              inseam: s.inseamOption,
              status: s.isActive ? 'Active' : 'Inactive',
            }))
          );
        }
      })
      .catch(() => undefined);
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sizeName.trim()) return;
    const tempId = Date.now().toString();
    setSizes([
      ...sizes,
      {
        id: tempId,
        buyer,
        sizeName,
        displayName: displayName || sizeName,
        sortingNo: Number(sortingNo),
        inseam,
        status: 'Active',
      },
    ]);
    const payload = {
      buyerName: buyer,
      sizeCode: sizeName,
      displayLabel: displayName || sizeName,
      sortOrder: Number(sortingNo),
      inseamOption: inseam,
    };
    setSizeName('');
    setDisplayName('');
    setIsModalOpen(false);

    await api
      .post<{ id: string }>('/merchandising/sizes', payload)
      .then((res) => {
        if (res.data?.id) {
          setSizes((prev) => prev.map((s) => (s.id === tempId ? { ...s, id: res.data.id } : s)));
        }
      })
      .catch(() => undefined);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Size Library Master Setup</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage apparel measurement sizes, display labels, sorting priorities, and inseam variations.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Size Definition</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <th className="py-2.5 px-3">Sort #</th>
              <th className="py-2.5 px-3">Buyer</th>
              <th className="py-2.5 px-3">Size Code</th>
              <th className="py-2.5 px-3">Display Label</th>
              <th className="py-2.5 px-3">Inseam Option</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {sizes.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono font-bold text-blue-600">{s.sortingNo}</td>
                <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">{s.buyer}</td>
                <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">{s.sizeName}</td>
                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{s.displayName}</td>
                <td className="py-2.5 px-3 font-mono text-slate-500">{s.inseam}</td>
                <td className="py-2.5 px-3 text-center">
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {s.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b pb-2">Add New Size</h3>
            <form onSubmit={handleAdd} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-medium">Buyer</label>
                <select
                  value={buyer}
                  onChange={(e) => setBuyer(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                >
                  <option value="AURORA TEXTILES">AURORA TEXTILES</option>
                  <option value="NORDIC APPAREL GROUP">NORDIC APPAREL GROUP</option>
                  <option value="GLOBAL RETAIL PARTNERS">GLOBAL RETAIL PARTNERS</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium">Size Code (e.g. XL)</label>
                  <input
                    type="text"
                    required
                    value={sizeName}
                    onChange={(e) => setSizeName(e.target.value)}
                    className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium">Sort Order</label>
                  <input
                    type="number"
                    value={sortingNo}
                    onChange={(e) => setSortingNo(Number(e.target.value))}
                    className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium">Display Name</label>
                <input
                  type="text"
                  placeholder="e.g. Extra Large (42-44)"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium">Inseam Option</label>
                <input
                  type="text"
                  placeholder="e.g. Regular, 32L"
                  value={inseam}
                  onChange={(e) => setInseam(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="rounded border px-3 py-1.5">
                  Cancel
                </button>
                <button type="submit" className="rounded bg-blue-600 px-3 py-1.5 font-bold text-white">
                  Save Size
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
