'use client';

import React, { useState } from 'react';
import { Plus, X, Building2 } from 'lucide-react';

export default function BuyersClient({ initialBuyers }: { initialBuyers: any[] }) {
  const [buyers, setBuyers] = useState(initialBuyers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [incoterms, setIncoterms] = useState('FOB');

  const handleAddBuyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !name) {
      alert('Buyer Code and Name are required.');
      return;
    }

    const tempId = Math.random().toString();
    const payload = {
      code: code.toUpperCase(),
      name,
      country,
      contactPerson,
      email,
      incoterms,
    };

    const newBuyer = {
      id: tempId,
      ...payload,
      _count: { styles: 0, purchaseOrders: 0 },
    };

    setBuyers((prev) => [newBuyer, ...prev]);
    setIsModalOpen(false);
    setCode('');
    setName('');
    setCountry('');
    setContactPerson('');
    setEmail('');

    if (typeof fetch === 'function') {
      try {
        const res = await fetch('/api/erp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ entity: 'buyer', data: payload }),
        });
        if (res.ok) {
          const json = await res.json();
          if (json.data) {
            setBuyers((prev) => prev.map((b) => (b.id === tempId ? json.data : b)));
          }
        }
      } catch {}
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Buyer Master Setup</h1>
          <p className="text-xs text-slate-500">
            Registered foreign buyer accounts, country codes, payment terms, and contact profiles.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center space-x-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Buyer</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
              <tr>
                <th className="py-3 px-4">Buyer Code</th>
                <th className="py-3 px-4">Buyer Name</th>
                <th className="py-3 px-4">Country</th>
                <th className="py-3 px-4">Contact Person</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4 text-center">IncoTerms</th>
                <th className="py-3 px-4 text-center">Styles</th>
                <th className="py-3 px-4 text-center">Active Orders</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {buyers.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-mono font-bold text-blue-600">{b.code}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{b.name}</td>
                  <td className="py-3 px-4">{b.country}</td>
                  <td className="py-3 px-4">{b.contactPerson || '-'}</td>
                  <td className="py-3 px-4 text-slate-500">{b.email || '-'}</td>
                  <td className="py-3 px-4 text-center font-mono">{b.incoterms}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold">
                      {b._count.styles} Styles
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex items-center rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                      {b._count.purchaseOrders} POs
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-0.5 text-[10px] font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Add New Buyer</h3>
              <button onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddBuyer} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Buyer Code (Short Name)</label>
                <input
                  type="text"
                  placeholder="e.g. METRO ATTIRE, HNM, PRIMARK"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-3 uppercase font-mono font-bold"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Company Legal Name</label>
                <input
                  type="text"
                  placeholder="e.g. Inditex Spain S.A."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-3"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Country</label>
                  <input
                    type="text"
                    placeholder="e.g. Spain"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-3"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">IncoTerms</label>
                  <select
                    value={incoterms}
                    onChange={(e) => setIncoterms(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-2"
                  >
                    <option>FOB</option>
                    <option>C&F</option>
                    <option>CIF</option>
                    <option>EXW</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Contact Person</label>
                <input
                  type="text"
                  placeholder="Contact person name"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-3"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  placeholder="purchasing@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-3"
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
                  Save Buyer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
