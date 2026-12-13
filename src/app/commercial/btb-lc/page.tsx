'use client';

import React, { useEffect, useState } from 'react';
import { Landmark, Plus, X, Loader2, Printer, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api, ApiClientError } from '@/lib/api-client';
import { downloadGarmentsExcel, printGarmentsReport, type GarmentsReportConfig } from '@/lib/erp-export';

interface BtbRow {
  id: string;
  btbLcNo: string;
  masterLcNo: string;
  supplierName: string;
  category: string;
  lcValueUsd: number;
  issueDate: string;
  maturityDate: string;
  bankName: string;
  status: string;
}

export default function BtbLcPage() {
  const [rows, setRows] = useState<BtbRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [btbLcNo, setBtbLcNo] = useState('');
  const [masterLcNo, setMasterLcNo] = useState('LC-AUR-2026-019');
  const [supplierName, setSupplierName] = useState('');
  const [category, setCategory] = useState('Fabric');
  const [lcValueUsd, setLcValueUsd] = useState(25000);
  const [maturityDate, setMaturityDate] = useState('2027-02-10');
  const [bankName, setBankName] = useState('Dutch-Bangla Bank PLC');

  useEffect(() => {
    api
      .get<BtbRow[]>('/commercial/btb-lcs')
      .then((res) => setRows(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await api.post<BtbRow>('/commercial/btb-lcs', {
        btbLcNo,
        masterExportLc: masterLcNo,
        supplierName,
        category,
        valueUsd: Number(lcValueUsd),
        maturityDate,
        issuingBank: bankName,
      });
      if (res.data) {
        setRows((prev) => [res.data, ...prev]);
        setIsModalOpen(false);
        setBtbLcNo('');
        setSupplierName('');
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to open BTB L/C.');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const res = await api.patch<BtbRow>(`/commercial/btb-lcs/${id}`, { status });
      if (res.data) setRows((prev) => prev.map((r) => (r.id === id ? res.data : r)));
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to update status.');
    }
  };

  const buildReport = (): GarmentsReportConfig => ({
    headerTag: 'COMMERCIAL BTB L/C',
    periodLabel: 'Back-to-Back Import L/C Register',
    subPeriodLabel: `Total BTB L/Cs: ${rows.length}`,
    bannerTitle: 'BACK-TO-BACK (BTB) IMPORT L/C & MATURITY REGISTER',
    alerts: [{ label: 'Total BTB Commitment', value: `$${rows.reduce((s, r) => s + r.lcValueUsd, 0).toLocaleString()}`, tone: 'cyan' }],
    kpis: [
      { label: 'OPENED L/Cs:', value: rows.filter((r) => r.status === 'Opened').length, tone: 'yellow' },
      { label: 'DOCS RETIRED:', value: rows.filter((r) => r.status === 'Docs Retired').length, tone: 'cyan' },
      { label: 'SETTLED:', value: rows.filter((r) => r.status === 'Settled').length, tone: 'green' },
    ],
    columns: [
      { header: 'BTB L/C NO', align: 'center' },
      { header: 'MASTER L/C', align: 'center' },
      { header: 'SUPPLIER', align: 'left' },
      { header: 'CATEGORY', align: 'center' },
      { header: 'VALUE ($ USD)', align: 'right' },
      { header: 'MATURITY', align: 'center' },
      { header: 'BANK', align: 'left' },
      { header: 'STATUS', align: 'center' },
    ],
    rows: rows.map((r) => ({
      cellTones: { 4: 'cyan', 7: r.status === 'Settled' ? 'green' : 'yellow' },
      cells: [r.btbLcNo, r.masterLcNo, r.supplierName, r.category, `$${r.lcValueUsd.toLocaleString()}`, new Date(r.maturityDate).toLocaleDateString('en-GB'), r.bankName, r.status],
    })),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Back-to-Back (BTB) L/C Management</h1>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-[#0b63f6]" />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Track import BTB L/Cs opened against Buyer Master Export L/Cs for yarn, fabric, accessories &amp; bank maturity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MotionButton type="button" onClick={() => downloadGarmentsExcel(buildReport(), 'Commercial-BTB-LC')} className="inline-flex items-center gap-1.5 rounded-lg bg-[#00a854] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#008f47]">
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </MotionButton>
          <MotionButton type="button" onClick={() => printGarmentsReport(buildReport())} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-900">
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </MotionButton>
          <MotionButton onClick={() => { setErrorMsg(''); setIsModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0952cc]">
            <Plus className="h-4 w-4" />
            <span>Open BTB L/C</span>
          </MotionButton>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead>
            <tr className="border-b border-slate-200 bg-[#d8e6f8] font-bold text-[#0f172a] dark:border-slate-800 dark:bg-slate-800 dark:text-white">
              <th className="py-2.5 px-3">BTB L/C No</th>
              <th className="py-2.5 px-3">Master L/C</th>
              <th className="py-2.5 px-3">Supplier &amp; Bank</th>
              <th className="py-2.5 px-3">Category</th>
              <th className="py-2.5 px-3 text-right">Value ($ USD)</th>
              <th className="py-2.5 px-3 text-center">Maturity Date</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r, idx) => (
              <MotionTableRow key={r.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{r.btbLcNo}</td>
                <td className="py-2.5 px-3 font-mono">{r.masterLcNo}</td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold">{r.supplierName}</div>
                  <div className="text-[10px] text-slate-400">{r.bankName}</div>
                </td>
                <td className="py-2.5 px-3">{r.category}</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold">${r.lcValueUsd.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-center font-mono">{new Date(r.maturityDate).toLocaleDateString('en-GB')}</td>
                <td className="py-2.5 px-3 text-center">
                  <select
                    value={r.status}
                    onChange={(e) => handleStatusChange(r.id, e.target.value)}
                    className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="Opened">Opened</option>
                    <option value="Docs Retired">Docs Retired</option>
                    <option value="Settled">Settled</option>
                  </select>
                </td>
              </MotionTableRow>
            ))}
          </tbody>
        </table>
      </MotionCard>

      <AnimatedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-md">
        <div className="w-full rounded-2xl border bg-white shadow-2xl overflow-hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <Landmark className="h-4 w-4 text-[#0b63f6]" />
              <h3 className="text-sm font-bold">Open Back-to-Back L/C</h3>
            </div>
            <MotionButton onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400"><X className="h-4 w-4" /></MotionButton>
          </div>
          <form onSubmit={handleAdd} className="p-5 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block font-bold mb-1">BTB L/C No</label><input type="text" placeholder="BTB-2026-77115" value={btbLcNo} onChange={(e) => setBtbLcNo(e.target.value)} className="w-full h-8 rounded border px-2.5 font-mono dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Master Export L/C</label><input type="text" value={masterLcNo} onChange={(e) => setMasterLcNo(e.target.value)} className="w-full h-8 rounded border px-2.5 font-mono dark:bg-slate-800" required /></div>
            </div>
            <div><label className="block font-bold mb-1">Supplier Name</label><input type="text" placeholder="e.g. Pakiza Spinning Mills" value={supplierName} onChange={(e) => setSupplierName(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required /></div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block font-bold mb-1">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800">
                  <option value="Yarn">Yarn</option>
                  <option value="Fabric">Fabric</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Packaging">Packaging</option>
                </select>
              </div>
              <div><label className="block font-bold mb-1">Value ($ USD)</label><input type="number" value={lcValueUsd} onChange={(e) => setLcValueUsd(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Maturity</label><input type="date" value={maturityDate} onChange={(e) => setMaturityDate(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
            </div>
            <div><label className="block font-bold mb-1">Issuing Bank</label><input type="text" value={bankName} onChange={(e) => setBankName(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" /></div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <MotionButton type="button" onClick={() => setIsModalOpen(false)} className="rounded-lg border px-4 py-2 font-semibold">Cancel</MotionButton>
              <MotionButton type="submit" className="rounded-lg bg-[#0b63f6] px-4 py-2 font-bold text-white">Save BTB L/C</MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>
    </div>
  );
}
