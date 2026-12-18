'use client';

import React, { useState, useEffect } from 'react';
import { Plus, X, Printer, FileSpreadsheet } from 'lucide-react';
import { api, ApiClientError } from '@/lib/api-client';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import {
  downloadGarmentsExcel,
  printGarmentsReport,
  type GarmentsReportConfig,
} from '@/lib/erp-export';

export default function BuyersClient({ initialBuyers }: { initialBuyers: any[] }) {
  const [buyers, setBuyers] = useState(initialBuyers);
  const [errorMsg, setErrorMsg] = useState('');
  useEffect(() => {
    setBuyers(initialBuyers);
  }, [initialBuyers]);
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

    setErrorMsg('');
    setBuyers((prev) => [newBuyer, ...prev]);
    setIsModalOpen(false);
    setCode('');
    setName('');
    setCountry('');
    setContactPerson('');
    setEmail('');

    try {
      const json = await api.post<any>('/merchandising/buyers', payload);
      if (json.data) {
        setBuyers((prev) =>
          prev.map((b) =>
            b.id === tempId
              ? { ...json.data, _count: json.data._count || { styles: 0, purchaseOrders: 0 } }
              : b
          )
        );
      }
    } catch (err) {
      setBuyers((prev) => prev.filter((b) => b.id !== tempId));
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to save buyer.');
    }
  };

  const buildBuyersReport = (): GarmentsReportConfig => ({
    headerTag: 'BUYER MASTER',
    periodLabel: `Total Buyers: ${buyers.length}`,
    subPeriodLabel: `Active POs: ${buyers.reduce((s, b) => s + (b._count?.purchaseOrders || 0), 0)}`,
    bannerTitle: 'REGISTERED FOREIGN BUYER MASTER SUMMARY',
    alerts: [
      {
        label: 'Missing Email Count',
        value: buyers.filter((b) => !b.email).length,
        tone: buyers.some((b) => !b.email) ? 'yellow' : 'green',
      },
    ],
    kpis: [
      { label: 'TOTAL REGISTERED BUYERS:', value: buyers.length, tone: 'cyan' },
      { label: 'Active Styles', value: buyers.reduce((s, b) => s + (b._count?.styles || 0), 0), tone: 'green' },
      { label: 'Active POs', value: buyers.reduce((s, b) => s + (b._count?.purchaseOrders || 0), 0), tone: 'magenta' },
    ],
    columns: [
      { header: 'SL', align: 'center' },
      { header: 'BUYER CODE', align: 'center' },
      { header: 'BUYER NAME', align: 'left' },
      { header: 'COUNTRY', align: 'center' },
      { header: 'CONTACT PERSON', align: 'left' },
      { header: 'EMAIL', align: 'left' },
      { header: 'INCOTERMS', align: 'center' },
      { header: 'STYLES', align: 'center' },
      { header: 'ACTIVE POS', align: 'center' },
      { header: 'STATUS', align: 'center' },
    ],
    rows: buyers.map((b, idx) => ({
      cellTones: { 8: (b._count?.purchaseOrders || 0) > 0 ? 'cyan' : 'normal', 9: 'green' },
      cells: [
        idx + 1,
        b.code,
        b.name,
        b.country || '-',
        b.contactPerson || '-',
        b.email || '-',
        b.incoterms || 'FOB',
        b._count?.styles || 0,
        b._count?.purchaseOrders || 0,
        'ACTIVE',
      ],
    })),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Buyer Master Setup</h1>
          <p className="text-xs text-slate-500">
            Registered foreign buyer accounts, country codes, payment terms, and contact profiles.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MotionButton
            type="button"
            onClick={() => downloadGarmentsExcel(buildBuyersReport(), 'Buyer-Master-Summary')}
            className="inline-flex items-center space-x-1.5 rounded-md bg-[#00a854] px-3 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-[#008f47]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Excel</span>
          </MotionButton>
          <MotionButton
            type="button"
            onClick={() => printGarmentsReport(buildBuyersReport())}
            className="inline-flex items-center space-x-1.5 rounded-md bg-slate-800 px-3 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-slate-900"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print</span>
          </MotionButton>
          <MotionButton
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center space-x-2 rounded-md bg-[#0b63f6] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-[#0952cc] transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Buyer</span>
          </MotionButton>
        </div>
      </div>

      <MotionCard className="rounded-lg border border-[#cbd5e1] bg-white shadow-2xs overflow-hidden">
        {errorMsg && (
          <div className="border-b border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#cbd5e1] bg-[#d8e6f8] font-bold text-[#0f172a]">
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
              {buyers.map((b, idx) => (
                <MotionTableRow key={b.id} index={idx} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-mono font-bold text-blue-600">{b.code}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{b.name}</td>
                  <td className="py-3 px-4">{b.country}</td>
                  <td className="py-3 px-4">{b.contactPerson || '-'}</td>
                  <td className="py-3 px-4 text-slate-500">{b.email || '-'}</td>
                  <td className="py-3 px-4 text-center font-mono">{b.incoterms}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold">
                      {b._count?.styles ?? 0} Styles
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex items-center rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                      {b._count?.purchaseOrders ?? 0} POs
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-0.5 text-[10px] font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                      Active
                    </span>
                  </td>
                </MotionTableRow>
              ))}
            </tbody>
          </table>
        </div>
      </MotionCard>

      <AnimatedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-md">
        <div className="w-full rounded-xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 px-5 py-4 bg-slate-50 dark:bg-slate-800/80">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Add New Buyer</h3>
            <MotionButton onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              <X className="h-5 w-5" />
            </MotionButton>
          </div>
          <form onSubmit={handleAddBuyer} className="p-5 space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Buyer Code (Short Name)</label>
              <input
                type="text"
                placeholder="e.g. METRO ATTIRE, HNM, PRIMARK"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-8 rounded border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400 px-3 uppercase font-mono font-bold focus:border-[#0b63f6] focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Full Company Legal Name</label>
              <input
                type="text"
                placeholder="e.g. Inditex Spain S.A."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-8 rounded border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400 px-3 focus:border-[#0b63f6] focus:outline-none"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Country</label>
                <input
                  type="text"
                  placeholder="e.g. Spain"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400 px-3 focus:border-[#0b63f6] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">IncoTerms</label>
                <select
                  value={incoterms}
                  onChange={(e) => setIncoterms(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 bg-white text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white px-2 focus:border-[#0b63f6] focus:outline-none"
                >
                  <option>FOB</option>
                  <option>C&F</option>
                  <option>CIF</option>
                  <option>EXW</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Contact Person</label>
              <input
                type="text"
                placeholder="Contact person name"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="w-full h-8 rounded border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400 px-3 focus:border-[#0b63f6] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">Email</label>
              <input
                type="email"
                placeholder="purchasing@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-8 rounded border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400 px-3 focus:border-[#0b63f6] focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200 dark:border-slate-700">
              <MotionButton
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </MotionButton>
              <MotionButton
                type="submit"
                className="rounded bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-blue-700"
              >
                Save Buyer
              </MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>
    </div>
  );
}
