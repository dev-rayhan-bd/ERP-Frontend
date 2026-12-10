'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, Plus, X, Loader2, Printer, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api, ApiClientError } from '@/lib/api-client';
import { downloadGarmentsExcel, printGarmentsReport, type GarmentsReportConfig } from '@/lib/erp-export';

interface RejectionRow {
  id: string;
  poId: string;
  colorName: string;
  sizeLabel: string;
  cuttingReject: number;
  sewingReject: number;
  finishingReject: number;
  totalReject: number;
  recordedDate: string;
  purchaseOrder?: {
    poNo: string;
    orderQty: number;
    buyer?: { name: string };
    style?: { styleNo: string };
  };
}

interface PoOption {
  id: string;
  poNo: string;
  buyer?: { name: string };
  style?: { styleNo: string };
}

export default function QualityRejectionsPage() {
  const [rows, setRows] = useState<RejectionRow[]>([]);
  const [pos, setPos] = useState<PoOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [poId, setPoId] = useState('');
  const [colorName, setColorName] = useState('Navy Blue');
  const [sizeLabel, setSizeLabel] = useState('M');
  const [cuttingReject, setCuttingReject] = useState(5);
  const [sewingReject, setSewingReject] = useState(12);
  const [finishingReject, setFinishingReject] = useState(3);

  useEffect(() => {
    Promise.all([
      api.get<RejectionRow[]>('/quality/rejections'),
      api.get<PoOption[]>('/merchandising/purchase-orders'),
    ])
      .then(([rRes, pRes]) => {
        setRows(rRes.data || []);
        const poList = pRes.data || [];
        setPos(poList);
        if (poList[0]) setPoId(poList[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!poId) return;
    setErrorMsg('');
    try {
      const res = await api.post<RejectionRow>('/quality/rejections', {
        poId,
        colorName,
        sizeLabel,
        cuttingReject: Number(cuttingReject),
        sewingReject: Number(sewingReject),
        finishingReject: Number(finishingReject),
      });
      if (res.data) {
        setRows((prev) => [res.data, ...prev]);
        setIsModalOpen(false);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to log garment rejection.');
    }
  };

  const buildReport = (): GarmentsReportConfig => ({
    headerTag: 'REJECTION LEDGER',
    periodLabel: 'Cutting, Sewing & Finishing Rejects',
    subPeriodLabel: `Records: ${rows.length}`,
    bannerTitle: 'DEPARTMENTAL GARMENT REJECTION & WASTAGE LEDGER',
    alerts: [{ label: 'Total Rejected Pcs', value: rows.reduce((s, r) => s + r.totalReject, 0), tone: 'yellow' }],
    kpis: [
      { label: 'CUTTING REJECTS:', value: rows.reduce((s, r) => s + r.cuttingReject, 0), tone: 'yellow' },
      { label: 'SEWING REJECTS:', value: rows.reduce((s, r) => s + r.sewingReject, 0), tone: 'magenta' },
      { label: 'FINISHING REJECTS:', value: rows.reduce((s, r) => s + r.finishingReject, 0), tone: 'cyan' },
    ],
    columns: [
      { header: 'PO NUMBER', align: 'center' },
      { header: 'BUYER / STYLE', align: 'left' },
      { header: 'COLOR', align: 'left' },
      { header: 'SIZE', align: 'center' },
      { header: 'CUTTING', align: 'right' },
      { header: 'SEWING', align: 'right' },
      { header: 'FINISHING', align: 'right' },
      { header: 'TOTAL REJECT', align: 'right' },
    ],
    rows: rows.map((r) => ({
      rowTone: r.totalReject > 30 ? 'yellow' : 'normal',
      cellTones: { 7: 'yellow' },
      cells: [
        r.purchaseOrder?.poNo || '-',
        `${r.purchaseOrder?.buyer?.name || '-'} / ${r.purchaseOrder?.style?.styleNo || '-'}`,
        r.colorName,
        r.sizeLabel,
        r.cuttingReject,
        r.sewingReject,
        r.finishingReject,
        r.totalReject,
      ],
    })),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Defect &amp; Rejection Ledger</h1>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-[#0b63f6]" />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Color- and size-wise garment rejections across Cutting, Sewing, and Finishing floors.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MotionButton type="button" onClick={() => downloadGarmentsExcel(buildReport(), 'Garment-Rejections-Ledger')} className="inline-flex items-center gap-1.5 rounded-lg bg-[#00a854] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#008f47]">
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </MotionButton>
          <MotionButton type="button" onClick={() => printGarmentsReport(buildReport())} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-900">
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </MotionButton>
          <MotionButton onClick={() => { setErrorMsg(''); setIsModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0952cc]">
            <Plus className="h-4 w-4" />
            <span>Log Rejection</span>
          </MotionButton>
        </div>
      </div>

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-[#d8e6f8] font-bold text-[#0f172a] dark:border-slate-800 dark:bg-slate-800 dark:text-white">
              <th className="py-2.5 px-3">PO Number</th>
              <th className="py-2.5 px-3">Buyer &amp; Style</th>
              <th className="py-2.5 px-3">Color</th>
              <th className="py-2.5 px-3 text-center">Size</th>
              <th className="py-2.5 px-3 text-right">Cutting Rej</th>
              <th className="py-2.5 px-3 text-right">Sewing Rej</th>
              <th className="py-2.5 px-3 text-right">Finishing Rej</th>
              <th className="py-2.5 px-3 text-right">Total Reject</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r, idx) => (
              <MotionTableRow key={r.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{r.purchaseOrder?.poNo || '-'}</td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold">{r.purchaseOrder?.buyer?.name || '-'}</div>
                  <div className="font-mono text-[10px] text-slate-400">{r.purchaseOrder?.style?.styleNo || '-'}</div>
                </td>
                <td className="py-2.5 px-3">{r.colorName}</td>
                <td className="py-2.5 px-3 text-center font-mono font-bold">{r.sizeLabel}</td>
                <td className="py-2.5 px-3 text-right font-mono">{r.cuttingReject}</td>
                <td className="py-2.5 px-3 text-right font-mono text-amber-600">{r.sewingReject}</td>
                <td className="py-2.5 px-3 text-right font-mono">{r.finishingReject}</td>
                <td className="py-2.5 px-3 text-right font-mono font-extrabold text-rose-600">{r.totalReject} pcs</td>
              </MotionTableRow>
            ))}
          </tbody>
        </table>
      </MotionCard>

      <AnimatedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-md">
        <div className="w-full rounded-2xl border bg-white shadow-2xl overflow-hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <h3 className="text-sm font-bold">Log Garment Rejections</h3>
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
            <div>
              <label className="block font-bold mb-1">Purchase Order</label>
              <select value={poId} onChange={(e) => setPoId(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required>
                {pos.map((p) => (
                  <option key={p.id} value={p.id}>{p.poNo} — {p.buyer?.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block font-bold mb-1">Color</label><input type="text" value={colorName} onChange={(e) => setColorName(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Size</label><input type="text" value={sizeLabel} onChange={(e) => setSizeLabel(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required /></div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div><label className="block font-bold mb-1">Cutting Rej</label><input type="number" min="0" value={cuttingReject} onChange={(e) => setCuttingReject(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" /></div>
              <div><label className="block font-bold mb-1">Sewing Rej</label><input type="number" min="0" value={sewingReject} onChange={(e) => setSewingReject(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" /></div>
              <div><label className="block font-bold mb-1">Finishing Rej</label><input type="number" min="0" value={finishingReject} onChange={(e) => setFinishingReject(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" /></div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <MotionButton type="button" onClick={() => setIsModalOpen(false)} className="rounded-lg border px-4 py-2 font-semibold">Cancel</MotionButton>
              <MotionButton type="submit" className="rounded-lg bg-[#0b63f6] px-4 py-2 font-bold text-white">Save Entry</MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>
    </div>
  );
}
