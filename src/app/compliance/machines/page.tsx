'use client';

import React, { useEffect, useState } from 'react';
import { Wrench, Plus, X, Loader2, Printer, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api, ApiClientError } from '@/lib/api-client';
import { downloadGarmentsExcel, printGarmentsReport, type GarmentsReportConfig } from '@/lib/erp-export';

interface MachineRow {
  id: string;
  assetTag: string;
  machineName: string;
  machineType: string;
  brandModel: string;
  floorName: string;
  lineNo: string;
  status: string;
  lastServiceDate: string;
  nextServiceDue: string;
}

export default function MachinesMaintenancePage() {
  const [rows, setRows] = useState<MachineRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [assetTag, setAssetTag] = useState('');
  const [machineName, setMachineName] = useState('Bar-Tack Automatic');
  const [machineType, setMachineType] = useState('Bartack');
  const [brandModel, setBrandModel] = useState('Juki LK-1900BN');
  const [floorName, setFloorName] = useState('Floor-01');
  const [lineNo, setLineNo] = useState('Line-01');
  const [nextServiceDue, setNextServiceDue] = useState('2027-01-15');

  useEffect(() => {
    api
      .get<MachineRow[]>('/compliance/machines')
      .then((res) => setRows(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await api.post<MachineRow>('/compliance/machines', {
        assetTag,
        machineName,
        machineType,
        brandModel,
        floorName,
        lineNo,
        status: 'Operational',
        nextServiceDate: nextServiceDue,
      });
      if (res.data) {
        setRows((prev) => [res.data, ...prev]);
        setIsModalOpen(false);
        setAssetTag('');
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to add machine.');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const res = await api.patch<MachineRow>(`/compliance/machines/${id}`, { status });
      if (res.data) setRows((prev) => prev.map((r) => (r.id === id ? res.data : r)));
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to update machine.');
    }
  };

  const buildReport = (): GarmentsReportConfig => ({
    headerTag: 'MAINTENANCE REGISTRY',
    periodLabel: 'Floor Machinery & Preventive Service',
    subPeriodLabel: `Machines: ${rows.length}`,
    bannerTitle: 'GARMENTS FLOOR MACHINERY INVENTORY & MAINTENANCE LOG',
    alerts: [{ label: 'Under Maintenance', value: rows.filter((r) => r.status === 'Under Maintenance').length, tone: 'yellow' }],
    kpis: [
      { label: 'RUNNING MACHINES:', value: rows.filter((r) => r.status === 'Running').length, tone: 'green' },
      { label: 'STANDBY:', value: rows.filter((r) => r.status === 'Standby').length, tone: 'cyan' },
      { label: 'UNDER MAINTENANCE:', value: rows.filter((r) => r.status === 'Under Maintenance').length, tone: 'yellow' },
    ],
    columns: [
      { header: 'ASSET TAG', align: 'center' },
      { header: 'MACHINE', align: 'left' },
      { header: 'TYPE', align: 'center' },
      { header: 'BRAND / MODEL', align: 'left' },
      { header: 'FLOOR / LINE', align: 'center' },
      { header: 'NEXT SERVICE', align: 'center' },
      { header: 'STATUS', align: 'center' },
    ],
    rows: rows.map((r) => ({
      rowTone: r.status === 'Under Maintenance' ? 'yellow' : 'normal',
      cellTones: { 6: r.status === 'Running' ? 'green' : 'yellow' },
      cells: [r.assetTag, r.machineName, r.machineType, r.brandModel, `${r.floorName} / ${r.lineNo}`, new Date(r.nextServiceDue).toLocaleDateString('en-GB'), r.status],
    })),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Machine Inventory &amp; Maintenance</h1>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-[#0b63f6]" />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Track sewing, cutting &amp; utility machinery asset tags, line allocation, breakdowns &amp; service schedules.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MotionButton type="button" onClick={() => downloadGarmentsExcel(buildReport(), 'Machine-Maintenance-Registry')} className="inline-flex items-center gap-1.5 rounded-lg bg-[#00a854] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#008f47]">
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </MotionButton>
          <MotionButton type="button" onClick={() => printGarmentsReport(buildReport())} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-900">
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </MotionButton>
          <MotionButton onClick={() => { setErrorMsg(''); setIsModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0952cc]">
            <Plus className="h-4 w-4" />
            <span>Register Machine</span>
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
              <th className="py-2.5 px-3">Asset Tag</th>
              <th className="py-2.5 px-3">Machine &amp; Brand</th>
              <th className="py-2.5 px-3">Type</th>
              <th className="py-2.5 px-3">Allocation</th>
              <th className="py-2.5 px-3 text-center">Last Service</th>
              <th className="py-2.5 px-3 text-center">Next Service Due</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r, idx) => (
              <MotionTableRow key={r.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{r.assetTag}</td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold">{r.machineName}</div>
                  <div className="text-[10px] text-slate-400">{r.brandModel}</div>
                </td>
                <td className="py-2.5 px-3">{r.machineType}</td>
                <td className="py-2.5 px-3">{r.floorName} &bull; {r.lineNo}</td>
                <td className="py-2.5 px-3 text-center font-mono text-slate-500">{new Date(r.lastServiceDate).toLocaleDateString('en-GB')}</td>
                <td className="py-2.5 px-3 text-center font-mono font-semibold">{new Date(r.nextServiceDue).toLocaleDateString('en-GB')}</td>
                <td className="py-2.5 px-3 text-center">
                  <select
                    value={r.status}
                    onChange={(e) => handleStatusChange(r.id, e.target.value)}
                    className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="Running">Running</option>
                    <option value="Standby">Standby</option>
                    <option value="Under Maintenance">Under Maintenance</option>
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
              <Wrench className="h-4 w-4 text-[#0b63f6]" />
              <h3 className="text-sm font-bold">Register Factory Machine</h3>
            </div>
            <MotionButton onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400"><X className="h-4 w-4" /></MotionButton>
          </div>
          <form onSubmit={handleAdd} className="p-5 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block font-bold mb-1">Asset Tag</label><input type="text" placeholder="MC-JUKI-BT-022" value={assetTag} onChange={(e) => setAssetTag(e.target.value)} className="w-full h-8 rounded border px-2.5 font-mono dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Machine Type</label><input type="text" value={machineType} onChange={(e) => setMachineType(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required /></div>
            </div>
            <div><label className="block font-bold mb-1">Machine Name</label><input type="text" value={machineName} onChange={(e) => setMachineName(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required /></div>
            <div><label className="block font-bold mb-1">Brand &amp; Model</label><input type="text" value={brandModel} onChange={(e) => setBrandModel(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required /></div>
            <div className="grid grid-cols-3 gap-2">
              <div><label className="block font-bold mb-1">Floor</label><input type="text" value={floorName} onChange={(e) => setFloorName(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" /></div>
              <div><label className="block font-bold mb-1">Line No</label><input type="text" value={lineNo} onChange={(e) => setLineNo(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" /></div>
              <div><label className="block font-bold mb-1">Next Service</label><input type="date" value={nextServiceDue} onChange={(e) => setNextServiceDue(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <MotionButton type="button" onClick={() => setIsModalOpen(false)} className="rounded-lg border px-4 py-2 font-semibold">Cancel</MotionButton>
              <MotionButton type="submit" className="rounded-lg bg-[#0b63f6] px-4 py-2 font-bold text-white">Save Machine</MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>
    </div>
  );
}
