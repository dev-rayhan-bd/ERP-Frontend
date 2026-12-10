'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, Plus, X, Loader2, Printer, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api, ApiClientError } from '@/lib/api-client';
import { downloadGarmentsExcel, printGarmentsReport, type GarmentsReportConfig } from '@/lib/erp-export';

interface InspectionRow {
  id: string;
  inspectionNo: string;
  inspectionDate: string;
  stage: string;
  floorName: string;
  lineNo: string;
  buyerName: string;
  styleNo: string;
  poNo: string;
  checkedQty: number;
  passedQty: number;
  alterQty: number;
  rejectQty: number;
  defectsCount: number;
  dhuPct: number;
  topDefect: string | null;
  inspectorName: string;
  aqlResult: string;
}

export default function QualityInspectionPage() {
  const [rows, setRows] = useState<InspectionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [stage, setStage] = useState('Sewing Endline');
  const [lineNo, setLineNo] = useState('Line-01');
  const [buyerName, setBuyerName] = useState('AURORA TEXTILES');
  const [styleNo, setStyleNo] = useState('PU0481UOAY17');
  const [poNo, setPoNo] = useState('PO-2026-00412');
  const [checkedQty, setCheckedQty] = useState(800);
  const [passedQty, setPassedQty] = useState(782);
  const [alterQty, setAlterQty] = useState(14);
  const [rejectQty, setRejectQty] = useState(4);
  const [defectsCount, setDefectsCount] = useState(18);
  const [topDefect, setTopDefect] = useState('Broken Stitch / Open Seam');
  const [inspectorName, setInspectorName] = useState('Shamima Akter');

  useEffect(() => {
    api
      .get<InspectionRow[]>('/quality/inspections')
      .then((res) => setRows(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await api.post<InspectionRow>('/quality/inspections', {
        stage,
        floorName: 'Floor-01',
        lineNo,
        buyerName,
        styleNo,
        poNo,
        checkedQty: Number(checkedQty),
        passedQty: Number(passedQty),
        alterQty: Number(alterQty),
        rejectQty: Number(rejectQty),
        defectsCount: Number(defectsCount),
        topDefect,
        inspectorName,
      });
      if (res.data) {
        setRows((prev) => [res.data, ...prev]);
        setIsModalOpen(false);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to log QC inspection.');
    }
  };

  const avgDhu = rows.length > 0 ? Number((rows.reduce((s, r) => s + r.dhuPct, 0) / rows.length).toFixed(2)) : 0;

  const buildReport = (): GarmentsReportConfig => ({
    headerTag: 'QC & AQL REPORT',
    periodLabel: 'Inline & Endline Inspection Register',
    subPeriodLabel: `Audits: ${rows.length}`,
    bannerTitle: 'QUALITY ASSURANCE DHU% & AQL 2.5 INSPECTION REPORT',
    alerts: [{ label: 'Avg Factory DHU%', value: `${avgDhu}%`, tone: avgDhu <= 2.5 ? 'green' : 'yellow' }],
    kpis: [
      { label: 'TOTAL CHECKED PCS:', value: rows.reduce((s, r) => s + r.checkedQty, 0).toLocaleString(), tone: 'cyan' },
      { label: 'TOTAL PASSED PCS:', value: rows.reduce((s, r) => s + r.passedQty, 0).toLocaleString(), tone: 'green' },
      { label: 'AVG DHU%:', value: `${avgDhu}%`, tone: avgDhu <= 2.5 ? 'green' : 'yellow' },
    ],
    columns: [
      { header: 'QC NO', align: 'center' },
      { header: 'STAGE / LINE', align: 'left' },
      { header: 'BUYER / PO', align: 'left' },
      { header: 'CHECKED', align: 'right' },
      { header: 'PASS', align: 'right' },
      { header: 'ALTER', align: 'right' },
      { header: 'REJECT', align: 'right' },
      { header: 'DHU %', align: 'right' },
      { header: 'TOP DEFECT', align: 'left' },
      { header: 'AQL', align: 'center' },
    ],
    rows: rows.map((r) => ({
      rowTone: r.aqlResult !== 'Pass' ? 'yellow' : 'normal',
      cellTones: { 7: r.dhuPct > 2.5 ? 'yellow' : 'green', 9: r.aqlResult === 'Pass' ? 'green' : 'yellow' },
      cells: [
        r.inspectionNo,
        `${r.stage} (${r.lineNo})`,
        `${r.buyerName} / ${r.poNo}`,
        r.checkedQty,
        r.passedQty,
        r.alterQty,
        r.rejectQty,
        `${r.dhuPct}%`,
        r.topDefect || '-',
        r.aqlResult,
      ],
    })),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Inline &amp; Endline QC Inspection (DHU%)
            </h1>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-[#0b63f6]" />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Track Cutting, Sewing Inline/Endline, and Finishing AQL 2.5 inspections with automated DHU% calculation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MotionButton type="button" onClick={() => downloadGarmentsExcel(buildReport(), 'QC-DHU-Inspection-Report')} className="inline-flex items-center gap-1.5 rounded-lg bg-[#00a854] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#008f47]">
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </MotionButton>
          <MotionButton type="button" onClick={() => printGarmentsReport(buildReport())} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-900">
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </MotionButton>
          <MotionButton onClick={() => { setErrorMsg(''); setIsModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0952cc]">
            <Plus className="h-4 w-4" />
            <span>Log QC Inspection</span>
          </MotionButton>
        </div>
      </div>

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead>
            <tr className="border-b border-slate-200 bg-[#d8e6f8] font-bold text-[#0f172a] dark:border-slate-800 dark:bg-slate-800 dark:text-white">
              <th className="py-2.5 px-3">Inspection No</th>
              <th className="py-2.5 px-3">Stage &amp; Line</th>
              <th className="py-2.5 px-3">Buyer / Style / PO</th>
              <th className="py-2.5 px-3 text-right">Checked</th>
              <th className="py-2.5 px-3 text-right">Passed</th>
              <th className="py-2.5 px-3 text-right">Alter / Rej</th>
              <th className="py-2.5 px-3 text-right">DHU %</th>
              <th className="py-2.5 px-3">Top Defect &amp; Inspector</th>
              <th className="py-2.5 px-3 text-center">AQL Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r, idx) => (
              <MotionTableRow key={r.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{r.inspectionNo}</td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold">{r.stage}</div>
                  <div className="text-[10px] text-slate-400">{r.floorName} &bull; {r.lineNo}</div>
                </td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold">{r.buyerName}</div>
                  <div className="font-mono text-[10px] text-slate-400">{r.styleNo} ({r.poNo})</div>
                </td>
                <td className="py-2.5 px-3 text-right font-mono">{r.checkedQty}</td>
                <td className="py-2.5 px-3 text-right font-mono text-emerald-600">{r.passedQty}</td>
                <td className="py-2.5 px-3 text-right font-mono">{r.alterQty} / <span className="text-rose-600">{r.rejectQty}</span></td>
                <td className={`py-2.5 px-3 text-right font-mono font-extrabold ${r.dhuPct <= 2.5 ? 'text-emerald-600' : 'text-rose-600'}`}>{r.dhuPct}%</td>
                <td className="py-2.5 px-3">
                  <div>{r.topDefect || '-'}</div>
                  <div className="text-[10px] text-slate-400">{r.inspectorName}</div>
                </td>
                <td className="py-2.5 px-3 text-center">
                  <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${r.aqlResult === 'Pass' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {r.aqlResult}
                  </span>
                </td>
              </MotionTableRow>
            ))}
          </tbody>
        </table>
      </MotionCard>

      <AnimatedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-lg">
        <div className="w-full rounded-2xl border bg-white shadow-2xl overflow-hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#0b63f6]" />
              <h3 className="text-sm font-bold">Record QC Inspection</h3>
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
                <label className="block font-bold mb-1">QC Stage</label>
                <select value={stage} onChange={(e) => setStage(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800">
                  <option value="Cutting">Cutting</option>
                  <option value="Sewing Inline">Sewing Inline</option>
                  <option value="Sewing Endline">Sewing Endline</option>
                  <option value="Finishing AQL">Finishing AQL</option>
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Line No</label>
                <input type="text" value={lineNo} onChange={(e) => setLineNo(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block font-bold mb-1">Buyer</label>
                <input type="text" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required />
              </div>
              <div>
                <label className="block font-bold mb-1">Style No</label>
                <input type="text" value={styleNo} onChange={(e) => setStyleNo(e.target.value)} className="w-full h-8 rounded border px-2 font-mono dark:bg-slate-800" required />
              </div>
              <div>
                <label className="block font-bold mb-1">PO No</label>
                <input type="text" value={poNo} onChange={(e) => setPoNo(e.target.value)} className="w-full h-8 rounded border px-2 font-mono dark:bg-slate-800" required />
              </div>
            </div>
            <div className="grid grid-cols-5 gap-2">
              <div><label className="block font-bold mb-1">Checked</label><input type="number" value={checkedQty} onChange={(e) => setCheckedQty(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Passed</label><input type="number" value={passedQty} onChange={(e) => setPassedQty(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Alter</label><input type="number" value={alterQty} onChange={(e) => setAlterQty(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" /></div>
              <div><label className="block font-bold mb-1">Reject</label><input type="number" value={rejectQty} onChange={(e) => setRejectQty(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" /></div>
              <div><label className="block font-bold mb-1">Defects</label><input type="number" value={defectsCount} onChange={(e) => setDefectsCount(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">Top Defect Found</label>
                <input type="text" value={topDefect} onChange={(e) => setTopDefect(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" />
              </div>
              <div>
                <label className="block font-bold mb-1">QC Inspector</label>
                <input type="text" value={inspectorName} onChange={(e) => setInspectorName(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <MotionButton type="button" onClick={() => setIsModalOpen(false)} className="rounded-lg border px-4 py-2 font-semibold">Cancel</MotionButton>
              <MotionButton type="submit" className="rounded-lg bg-[#0b63f6] px-4 py-2 font-bold text-white">Save Inspection</MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>
    </div>
  );
}
