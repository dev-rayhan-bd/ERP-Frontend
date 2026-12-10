'use client';

import React, { useEffect, useState } from 'react';
import { Tag, Plus, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api-client';

export default function BuyerBrandPage() {
  const [brands, setBrands] = useState([
    { id: '1', buyer: 'AURORA TEXTILES', brandName: 'Aurora Basic Collection', remarks: 'European casual line', status: 'Active' },
    { id: '2', buyer: 'NORDIC APPAREL GROUP', brandName: 'Nordic Winter Tech', remarks: 'Thermal active wear', status: 'Active' },
    { id: '3', buyer: 'GLOBAL RETAIL PARTNERS', brandName: 'Pacific Casuals', remarks: 'Summer denim & tees', status: 'Active' },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [buyer, setBuyer] = useState('AURORA TEXTILES');
  const [brandName, setBrandName] = useState('');
  const [remarks, setRemarks] = useState('');

  const [buyerList, setBuyerList] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    Promise.all([
      api.get<any[]>('/merchandising/buyer-brands?limit=100'),
      api.get<Array<{ id: string; name: string }>>('/merchandising/buyers?limit=100'),
    ])
      .then(([brRes, bRes]) => {
        const buyers = bRes.data || [];
        setBuyerList(buyers);
        const buyerMap = new Map(buyers.map((b) => [b.id, b.name]));
        if (brRes.data && brRes.data.length > 0) {
          setBrands(
            brRes.data.map((br) => ({
              id: br.id,
              buyer: buyerMap.get(br.buyerId) || 'AURORA TEXTILES',
              brandName: br.name,
              remarks: br.remarks || '',
              status: br.isActive ? 'Active' : 'Inactive',
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) return;
    const tempId = Date.now().toString();
    const payload = { buyer, brandName, remarks };
    setBrands((prev) => [{ id: tempId, buyer, brandName, remarks, status: 'Active' }, ...prev]);
    setBrandName('');
    setRemarks('');
    setIsModalOpen(false);

    try {
      const matchedBuyer =
        buyerList.find((b) => b.name === buyer) || buyerList[0];
      if (matchedBuyer) {
        const json = await api.post<any>('/merchandising/buyer-brands', {
          buyerId: matchedBuyer.id,
          name: payload.brandName,
          remarks: payload.remarks,
        });
        if (json.data) {
          setBrands((prev) =>
            prev.map((b) =>
              b.id === tempId
                ? {
                    id: json.data.id,
                    buyer: matchedBuyer.name,
                    brandName: json.data.name,
                    remarks: json.data.remarks || '',
                    status: json.data.isActive ? 'Active' : 'Inactive',
                  }
                : b
            )
          );
        }
      }
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Buyer Brand Setup</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage corporate sub-brands and retail labels per buyer account.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Buyer Brand</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <th className="py-2.5 px-3">SL</th>
              <th className="py-2.5 px-3">Buyer Account</th>
              <th className="py-2.5 px-3">Brand Name</th>
              <th className="py-2.5 px-3">Remarks / Scope</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {brands.map((b, idx) => (
              <tr key={b.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">{b.buyer}</td>
                <td className="py-2.5 px-3 font-semibold text-blue-600 dark:text-blue-400">{b.brandName}</td>
                <td className="py-2.5 px-3 text-slate-500">{b.remarks}</td>
                <td className="py-2.5 px-3 text-center">
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {b.status}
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
            <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b pb-2">Add New Buyer Brand</h3>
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
              <div>
                <label className="block font-medium">Brand Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Urban Style"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium">Remarks</label>
                <input
                  type="text"
                  placeholder="e.g. Export market notes"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="rounded border px-3 py-1.5">
                  Cancel
                </button>
                <button type="submit" className="rounded bg-blue-600 px-3 py-1.5 font-bold text-white">
                  Save Brand
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
