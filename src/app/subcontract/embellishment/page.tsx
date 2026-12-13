'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles, Plus, X, Loader2, Printer, FileSpreadsheet, PackageCheck, AlertCircle } from 'lucide-react';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api, ApiClientError } from '@/lib/api-client';
import { downloadGarmentsExcel, printGarmentsReport, type GarmentsReportConfig } from '@/lib/erp-export';

interface ChallanRow {
  id: string;
  challanNo: string;
  processType: string;
  vendorName: string;
  buyerName: string;
  styleNo: string;
  poNo: string;
  colorName: string;
  sentPcs: number;
  receivedPcs: number;
  rejectPcs: number;
  ratePerPcs: number;
  currency: string;
  expectedDate: string;
  status: string;
}

export default function WashEmbellishmentPage() {
  const [rows, setRows] = useState<ChallanRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [receiveTarget, setReceiveTarget] = useState<ChallanRow | null>(null);
  const [receivedDelta, setReceivedDelta] = useState(500);
  const [rejectDelta, setRejectDelta] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  const [processType, setProcessType] = useState('Garment Wash');
  const [vendorName, setVendorName] = useState('EcoBlue Industrial Washing');
  const [buyerName, setBuyerName] = useState('AURORA TEXTILES');
  const [styleNo, setStyleNo] = useState('PU0481UOAY17');
  const [poNo, setPoNo] = useState('PO-2026-00412');
  const [colorName, setColorName] = useState('Navy Blue');
  const [sentPcs, setSentPcs] = useState(2000);
  const [ratePerPcs, setRatePerPcs] = useState(22);
  const [expectedDate, setExpectedDate] = useState('2026-12-20');

  useEffect(() => {
    api
      .get<ChallanRow[]>('/subcontract/challans')
      .then((res) => setRows(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await api.post<ChallanRow>('/subcontract/challans', {
        processType,
        vendorName,
        buyerName,
        styleNo,
        poNo,
        colorName,
        sentPcs: Number(sentPcs),
        ratePerPc: Number(ratePerPcs),
        returnDate: expectedDate,
      });
      if (res.data) {
        setRows((prev) => [res.data, ...prev]);
        setIsModalOpen(false);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to issue challan.');
    }
  };

  const handleReceive = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiveTarget) return;
    setErrorMsg('');
    try {
      const res = await api.patch<ChallanRow>(`/subcontract/challans/${receiveTarget.id}`, {
        receivedDelta: Number(receivedDelta),
        rejectDelta: Number(rejectDelta),
      });
      if (res.data) {
        setRows((prev) => prev.map((r) => (r.id === res.data.id ? res.data : r)));
        setReceiveTarget(null);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to update challan receive.');
    }
  };

  const buildReport = (): GarmentsReportConfig => ({
    headerTag: 'EMBELLISHMENT & WASH',
    periodLabel: 'Subcontract Challan Ledger',
    subPeriodLabel: `Challans: ${rows.length}`,
    bannerTitle: 'GARMENT WASH, PRINT, AOP & EMBROIDERY CHALLAN TRACKER',
    alerts: [{ label: 'Pending Outside Pcs', value: rows.reduce((s, r) => s + Math.max(0, r.sentPcs - r.receivedPcs - r.rejectPcs), 0).toLocaleString(), tone: 'yellow' }],
    kpis: [
      { label: 'TOTAL SENT PCS:', value: rows.reduce((s, r) => s + r.sentPcs, 0).toLocaleString(), tone: 'cyan' },
      { label: 'RECEIVED GOOD PCS:', value: rows.reduce((s, r) => s + r.receivedPcs, 0).toLocaleString(), tone: 'green' },
      { label: 'PROCESS REJECTS:', value: rows.reduce((s, r) => s + r.rejectPcs, 0), tone: 'yellow' },
    ],
    columns: [
      { header: 'CHALLAN NO', align: 'center' },
      { header: 'PROCESS', align: 'center' },
      { header: 'VENDOR / SUBCONTRACTOR', align: 'left' },
      { header: 'BUYER / PO', align: 'left' },
      { header: 'SENT', align: 'right' },
      { header: 'RECEIVED', align: 'right' },
      { header: 'BALANCE', align: 'right' },
      { header: 'RATE', align: 'right' },
      { header: 'STATUS', align: 'center' },
    ],
    rows: rows.map((r) => {
      const bal = Math.max(0, r.sentPcs - r.receivedPcs - r.rejectPcs);
      return {
        rowTone: bal > 0 ? 'yellow' : 'normal',
        cellTones: { 6: 'cyan', 8: r.status === 'Completed' ? 'green' : 'yellow' },
        cells: [r.challanNo, r.processType, r.vendorName, `${r.buyerName} (${r.poNo})`, r.sentPcs.toLocaleString(), r.receivedPcs.toLocaleString(), bal.toLocaleString(), `${r.ratePerPcs} ${r.currency}`, r.status],
      };
    }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Wash, Print, AOP &amp; Embroidery Subcontract
            </h1>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-[#0b63f6]" />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Gate-pass challan tracking for cut-panel printing, embroidery, AOP, and industrial garment washing.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MotionButton type="button" onClick={() => downloadGarmentsExcel(buildReport(), 'Wash-Print-Subcontract')} className="inline-flex items-center gap-1.5 rounded-lg bg-[#00a854] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#008f47]">
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </MotionButton>
          <MotionButton type="button" onClick={() => printGarmentsReport(buildReport())} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-900">
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </MotionButton>
          <MotionButton onClick={() => { setErrorMsg(''); setIsModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0952cc]">
            <Plus className="h-4 w-4" />
            <span>Issue Challan</span>
          </MotionButton>
        </div>
      </div>

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead>
            <tr className="border-b border-slate-200 bg-[#d8e6f8] font-bold text-[#0f172a] dark:border-slate-800 dark:bg-slate-800 dark:text-white">
              <th className="py-2.5 px-3">Challan No</th>
              <th className="py-2.5 px-3">Process</th>
              <th className="py-2.5 px-3">Subcontractor</th>
              <th className="py-2.5 px-3">Buyer / PO / Color</th>
              <th className="py-2.5 px-3 text-right">Sent</th>
              <th className="py-2.5 px-3 text-right">Received</th>
              <th className="py-2.5 px-3 text-right">Pending</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-3 text-center">Receive</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r, idx) => {
              const bal = Math.max(0, r.sentPcs - r.receivedPcs - r.rejectPcs);
              return (
                <MotionTableRow key={r.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{r.challanNo}</td>
                  <td className="py-2.5 px-3 font-semibold">{r.processType}</td>
                  <td className="py-2.5 px-3">{r.vendorName}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-medium">{r.buyerName} &bull; {r.colorName}</div>
                    <div className="font-mono text-[10px] text-slate-400">{r.poNo} ({r.styleNo})</div>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">{r.sentPcs.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-emerald-600">{r.receivedPcs.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-600">{bal.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${r.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    {bal > 0 && (
                      <MotionButton onClick={() => { setErrorMsg(''); setReceiveTarget(r); setReceivedDelta(bal); setRejectDelta(0); }} className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-700">
                        <PackageCheck className="h-3 w-3" /> Receive
                      </MotionButton>
                    )}
                  </td>
                </MotionTableRow>
              );
            })}
          </tbody>
        </table>
      </MotionCard>

      <AnimatedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-lg">
        <div className="w-full rounded-2xl border bg-white shadow-2xl overflow-hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#0b63f6]" />
              <h3 className="text-sm font-bold">Issue Subcontract Gate Challan</h3>
            </div>
            <MotionButton onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400"><X className="h-4 w-4" /></MotionButton>
          </div>
          <form onSubmit={handleAdd} className="p-5 space-y-3 text-xs">
            {errorMsg && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">Process Type</label>
                <select value={processType} onChange={(e) => setProcessType(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800">
                  <option value="Garment Wash">Garment Wash</option>
                  <option value="Screen Print">Screen Print</option>
                  <option value="AOP">AOP (All-Over Print)</option>
                  <option value="Embroidery">Embroidery</option>
                  <option value="Heat Transfer">Heat Transfer</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Vendor / Plant Name</label>
                <input type="text" value={vendorName} onChange={(e) => setVendorName(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div><label className="block font-bold mb-1">Buyer</label><input type="text" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Style No</label><input type="text" value={styleNo} onChange={(e) => setStyleNo(e.target.value)} className="w-full h-8 rounded border px-2 font-mono dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">PO No</label><input type="text" value={poNo} onChange={(e) => setPoNo(e.target.value)} className="w-full h-8 rounded border px-2 font-mono dark:bg-slate-800" required /></div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <div><label className="block font-bold mb-1">Color</label><input type="text" value={colorName} onChange={(e) => setColorName(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Sent Pcs</label><input type="number" value={sentPcs} onChange={(e) => setSentPcs(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Rate (৳)</label><input type="number" step="0.5" value={ratePerPcs} onChange={(e) => setRatePerPcs(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" /></div>
              <div><label className="block font-bold mb-1">Return Date</label><input type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <MotionButton type="button" onClick={() => setIsModalOpen(false)} className="rounded-lg border px-4 py-2 font-semibold">Cancel</MotionButton>
              <MotionButton type="submit" className="rounded-lg bg-[#0b63f6] px-4 py-2 font-bold text-white">Issue Challan</MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>

      <AnimatedModal isOpen={Boolean(receiveTarget)} onClose={() => setReceiveTarget(null)} maxWidthClass="max-w-sm">
        {receiveTarget && (
          <div className="w-full rounded-2xl border bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold border-b pb-2">Receive From Vendor — {receiveTarget.challanNo}</h3>
            <form onSubmit={handleReceive} className="mt-3 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block font-bold mb-1">Good Pcs Received</label><input type="number" min="0" value={receivedDelta} onChange={(e) => setReceivedDelta(Number(e.target.value))} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required /></div>
                <div><label className="block font-bold mb-1">Process Reject</label><input type="number" min="0" value={rejectDelta} onChange={(e) => setRejectDelta(Number(e.target.value))} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" /></div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <MotionButton type="button" onClick={() => setReceiveTarget(null)} className="rounded-lg border px-3 py-1.5 font-semibold">Cancel</MotionButton>
                <MotionButton type="submit" className="rounded-lg bg-emerald-600 px-4 py-1.5 font-bold text-white">Confirm Receive</MotionButton>
              </div>
            </form>
          </div>
        )}
      </AnimatedModal>
    </div>
  );
}
