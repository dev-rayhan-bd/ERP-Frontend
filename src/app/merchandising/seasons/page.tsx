'use client';

import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { api, ApiClientError } from '@/lib/api-client';

export default function SeasonMasterPage() {
  const [seasons, setSeasons] = useState([
    { id: '1', buyer: 'AURORA TEXTILES', seasonName: 'Summer 2026', seasonCode: 'SS26', remarks: 'Core summer basic drop', status: 'Active' },
    { id: '2', buyer: 'AURORA TEXTILES', seasonName: 'Winter 2026', seasonCode: 'AW26', remarks: 'Fleece and heavyweight knit', status: 'Active' },
    { id: '3', buyer: 'NORDIC APPAREL GROUP', seasonName: 'Spring 2027', seasonCode: 'SP27', remarks: 'Upcoming seasonal collection', status: 'Active' },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [buyer, setBuyer] = useState('AURORA TEXTILES');
  const [seasonName, setSeasonName] = useState('');
  const [seasonCode, setSeasonCode] = useState('');
  const [remarks, setRemarks] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    api
      .get<any[]>('/merchandising/seasons?limit=100')
      .then((json) => {
        if (json.data && json.data.length > 0) {
          setSeasons(
            json.data.map((s) => ({
              id: s.id,
              buyer: 'All Buyers',
              seasonName: s.name,
              seasonCode: s.code || s.name.slice(0, 4).toUpperCase(),
              remarks: 'Active seasonal export calendar',
              status: s.isActive ? 'Active' : 'Inactive',
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seasonName.trim()) return;
    const tempId = Date.now().toString();
    const payload = {
      buyer,
      seasonName,
      seasonCode: seasonCode || seasonName.slice(0, 4).toUpperCase(),
      remarks,
    };
    setErrorMsg('');
    setSeasons((prev) => [{ id: tempId, ...payload, status: 'Active' }, ...prev]);
    setSeasonName('');
    setSeasonCode('');
    setIsModalOpen(false);

    try {
      const json = await api.post<any>('/merchandising/seasons', {
        name: payload.seasonName,
        code: payload.seasonCode,
      });
      if (json.data) {
        setSeasons((prev) =>
          prev.map((s) =>
            s.id === tempId
              ? {
                  id: json.data.id,
                  buyer: 'All Buyers',
                  seasonName: json.data.name,
                  seasonCode: json.data.code || json.data.name.slice(0, 4).toUpperCase(),
                  remarks: 'Active seasonal export calendar',
                  status: json.data.isActive ? 'Active' : 'Inactive',
                }
              : s
          )
        );
      }
    } catch (err) {
      setSeasons((prev) => prev.filter((s) => s.id !== tempId));
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to save season.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Season Master Setup</h1>
          <p className="text-xs text-slate-500 mt-0.5">Define factory export delivery seasons and buyer placement calendars.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Season</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        {errorMsg && (
          <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <th className="py-2.5 px-3">SL</th>
              <th className="py-2.5 px-3">Buyer Account</th>
              <th className="py-2.5 px-3">Season Title</th>
              <th className="py-2.5 px-3 font-mono">Season Code</th>
              <th className="py-2.5 px-3">Remarks</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {seasons.map((s, idx) => (
              <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">{s.buyer}</td>
                <td className="py-2.5 px-3 font-semibold text-blue-600 dark:text-blue-400">{s.seasonName}</td>
                <td className="py-2.5 px-3 font-mono font-bold">{s.seasonCode}</td>
                <td className="py-2.5 px-3 text-slate-500">{s.remarks}</td>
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
            <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b pb-2">Add New Season</h3>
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
                <label className="block font-medium">Season Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Autumn / Winter 2027"
                  value={seasonName}
                  onChange={(e) => setSeasonName(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium">Season Code</label>
                <input
                  type="text"
                  placeholder="e.g. AW27"
                  value={seasonCode}
                  onChange={(e) => setSeasonCode(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium">Remarks</label>
                <input
                  type="text"
                  placeholder="Notes"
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
                  Save Season
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
