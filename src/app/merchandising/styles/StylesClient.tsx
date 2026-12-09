'use client';

import React, { useState } from 'react';
import { Plus, X, Layers } from 'lucide-react';

export default function StylesClient({ initialStyles, buyers }: { initialStyles: any[]; buyers: any[] }) {
  const [styles, setStyles] = useState(initialStyles);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [styleNo, setStyleNo] = useState('');
  const [buyerId, setBuyerId] = useState(buyers[0]?.id || '');
  const [description, setDescription] = useState('');
  const [productType, setProductType] = useState('Basic T-Shirt');
  const [season, setSeason] = useState('Summer 2026');
  const [department, setDepartment] = useState('Men');
  const [smv, setSmv] = useState(6.5);
  const [fobPrice, setFobPrice] = useState(3.5);

  const handleAddStyle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!styleNo) {
      alert('Style No is required');
      return;
    }

    const selectedBuyer = buyers.find((b) => b.id === buyerId) || buyers[0] || { id: buyerId, name: 'AURORA TEXTILES' };
    const tempId = Math.random().toString();
    const payload = {
      buyerId: selectedBuyer.id || buyerId,
      styleNo,
      description,
      productType,
      season,
      department,
      smv: Number(smv),
      fobPrice: Number(fobPrice),
    };

    const newStyle = {
      id: tempId,
      ...payload,
      buyer: selectedBuyer,
      fabricBoms: [{ id: '1', fabricStructure: 'Single Jersey', gsm: 160 }],
      _count: { purchaseOrders: 0 },
    };

    setStyles((prev) => [newStyle, ...prev]);
    setIsModalOpen(false);
    setStyleNo('');
    setDescription('');

    if (typeof fetch === 'function') {
      try {
        const res = await fetch('/api/erp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ entity: 'style', data: payload }),
        });
        if (res.ok) {
          const json = await res.json();
          if (json.data) {
            setStyles((prev) => prev.map((s) => (s.id === tempId ? json.data : s)));
          }
        }
      } catch {}
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Style Master & Tech Packs</h1>
          <p className="text-xs text-slate-500">
            Garment style definition, Standard Minute Value (SMV), and Fabric Bill of Materials (BOM).
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center space-x-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>New Style Entry</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
              <tr>
                <th className="py-3 px-4">Style No</th>
                <th className="py-3 px-4">Buyer</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Product Type</th>
                <th className="py-3 px-4">Season</th>
                <th className="py-3 px-4 text-center">SMV</th>
                <th className="py-3 px-4 text-right">FOB Price</th>
                <th className="py-3 px-4 text-center">Fabric BOM</th>
                <th className="py-3 px-4 text-center">Active Orders</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {styles.map((style) => (
                <tr key={style.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-mono font-bold text-blue-600">{style.styleNo}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{style.buyer.name}</td>
                  <td className="py-3 px-4 max-w-xs truncate text-slate-500">{style.description}</td>
                  <td className="py-3 px-4">{style.productType}</td>
                  <td className="py-3 px-4">{style.season}</td>
                  <td className="py-3 px-4 text-center font-bold text-slate-800">{style.smv.toFixed(2)} min</td>
                  <td className="py-3 px-4 text-right font-semibold">${style.fobPrice.toFixed(2)}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex items-center rounded bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                      {style.fabricBoms.length} Fabrics
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold">
                      {style._count.purchaseOrders} POs
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Dialog Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">New Style Master Registration</h3>
              <button onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddStyle} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Style Number</label>
                  <input
                    type="text"
                    placeholder="e.g. PU0481UOAY17"
                    value={styleNo}
                    onChange={(e) => setStyleNo(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-3 uppercase font-mono font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Buyer</label>
                  <select
                    value={buyerId}
                    onChange={(e) => setBuyerId(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-2 font-medium"
                  >
                    {buyers.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Style Description</label>
                <input
                  type="text"
                  placeholder="e.g. Men Round Neck 100% Cotton Single Jersey T-Shirt"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-3"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Product Category</label>
                  <select
                    value={productType}
                    onChange={(e) => setProductType(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-2 font-medium"
                  >
                    <option>Basic T-Shirt</option>
                    <option>Polo Shirt</option>
                    <option>Drop Shoulder</option>
                    <option>Hoodie / Fleece</option>
                    <option>Jogger Pant</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Season</label>
                  <select
                    value={season}
                    onChange={(e) => setSeason(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-2 font-medium"
                  >
                    <option>Summer 2026</option>
                    <option>Winter 2026</option>
                    <option>Spring 2027</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-2 font-medium"
                  >
                    <option>Men</option>
                    <option>Ladies</option>
                    <option>Boys</option>
                    <option>Girls</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Standard Minute Value (SMV)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={smv}
                    onChange={(e) => setSmv(Number(e.target.value))}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-bold text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">FOB Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={fobPrice}
                    onChange={(e) => setFobPrice(Number(e.target.value))}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-bold text-emerald-600"
                    required
                  />
                </div>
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
                  Save Style
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
