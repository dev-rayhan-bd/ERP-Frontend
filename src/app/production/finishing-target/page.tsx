'use client';

import React, { useState } from 'react';
import {
  Save,
  Trash2,
  RotateCcw,
  FileSpreadsheet,
  Plus,
  Package,
  Layers,
  Shirt,
  Scissors,
  CheckCircle2,
  Clock,
  Sparkles,
  Tv,
} from 'lucide-react';
import Link from 'next/link';

export default function DailyFinishingTargetPage() {
  const [factory, setFactory] = useState('Regards Fashion Ltd.');
  const [floor, setFloor] = useState('Floor-01');
  const [lineNo, setLineNo] = useState('Line-01');
  const [dateTime, setDateTime] = useState('2026-11-27T08:00');
  const [targetHour, setTargetHour] = useState(8);
  const [targetEffi, setTargetEffi] = useState(85);

  // Manpower Roles
  const [qualityCount, setQualityCount] = useState(2);
  const [ironCount, setIronCount] = useState(4);
  const [suckerCount, setSuckerCount] = useState(2);
  const [polyCount, setPolyCount] = useState(4);
  const [packingCount, setPackingCount] = useState(4);
  const [remarks, setRemarks] = useState('');

  // Live Balance Pipeline Metrics (Factory Finishing WIP Engine)
  const [orderQty, setOrderQty] = useState(25000);
  const [sewingQty, setSewingQty] = useState(18500);
  const [washRcvd, setWashRcvd] = useState(18200);
  const [finInput, setFinInput] = useState(17900);
  const [finQty, setFinQty] = useState(17200);

  // Calculated Real-time WIP
  const finishingWip = finInput - finQty;
  const washWip = sewingQty - washRcvd;

  // Allocated PO List
  const [allocations, setAllocations] = useState([
    {
      id: '1',
      buyer: 'AURORA TEXTILES',
      styleNo: 'PU0481UOAY17',
      poNo: 'PO-2026-00412',
      orderQty: 25000,
      smv: 3.2,
      dayTarget: 1600,
      targetPerHour: 200,
      reqHour: 8.0,
      tgtHour: 8.0,
      effi: 85,
      remarks: 'Standard poly pack carton ratio 24 pcs',
    },
    {
      id: '2',
      buyer: 'NORDIC APPAREL GROUP',
      styleNo: 'NK-8841-B',
      poNo: 'PO-2026-00488',
      orderQty: 18000,
      smv: 2.8,
      dayTarget: 1400,
      targetPerHour: 175,
      reqHour: 8.0,
      tgtHour: 8.0,
      effi: 88,
      remarks: 'Single hanger pack with sticker label',
    },
  ]);

  // Hourly Manpower Slots
  const hours = Array.from({ length: targetHour }, (_, i) => i + 1);

  // New PO Allocation Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newBuyer, setNewBuyer] = useState('GLOBAL RETAIL PARTNERS');
  const [newStyle, setNewStyle] = useState('GR-TEE-2026');
  const [newPo, setNewPo] = useState('PO-2026-00510');
  const [newDayTarget, setNewDayTarget] = useState(1200);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleAddAllocation = (e: React.FormEvent) => {
    e.preventDefault();
    const tPerHour = Math.round(newDayTarget / targetHour);
    const newAlloc = {
      id: Date.now().toString(),
      buyer: newBuyer,
      styleNo: newStyle,
      poNo: newPo,
      orderQty: 15000,
      smv: 3.0,
      dayTarget: Number(newDayTarget),
      targetPerHour: tPerHour,
      reqHour: targetHour,
      tgtHour: targetHour,
      effi: targetEffi,
      remarks: 'Added from floor setup',
    };
    setAllocations([...allocations, newAlloc]);
    setIsAddModalOpen(false);
  };

  const handleSaveAll = async () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
    if (typeof fetch === 'function') {
      try {
        await fetch('/api/erp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entity: 'finishingTarget',
            data: {
              factory,
              floor,
              lineNo,
              dateTime,
              targetHour,
              targetEffi,
              qualityCount,
              ironCount,
              suckerCount,
              polyCount,
              packingCount,
              remarks,
            },
          }),
        });
      } catch {}
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Direct TV Board Link */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Daily Finishing Target & Manpower Set</h1>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              Live Production
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure line finishing manpower (Iron, Sucker, Poly, Packer), target efficiency, and live WIP balancing.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          {saveSuccess && (
            <span className="flex items-center space-x-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded dark:bg-emerald-950/50">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Target Saved</span>
            </span>
          )}
          <Link
            href="/production/hourly-finishing-board"
            className="flex items-center space-x-1.5 rounded-lg border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700 shadow-sm hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-950/60 dark:text-purple-300"
          >
            <Tv className="h-4 w-4 text-purple-600" />
            <span>Open Realtime TV Board</span>
          </Link>
          <button
            onClick={handleSaveAll}
            className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 active:scale-95 transition"
          >
            <Save className="h-4 w-4" />
            <span>Save Setup</span>
          </button>
        </div>
      </div>

      {/* Top Form Grid: Filters & Manpower Setup */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Filter & Line Select */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Factory Line & Target Parameters
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300">Factory Name</label>
              <input
                type="text"
                disabled
                value={factory}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1.5 font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300">Floor</label>
                <select
                  value={floor}
                  onChange={(e) => setFloor(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="Floor-01">Floor-01</option>
                  <option value="Floor-02">Floor-02</option>
                  <option value="Floor-03">Floor-03</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300">Finishing Line</label>
                <select
                  value={lineNo}
                  onChange={(e) => setLineNo(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="Line-01">Line-01</option>
                  <option value="Line-02">Line-02</option>
                  <option value="Line-03">Line-03</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300">Target Working Hours</label>
                <input
                  type="number"
                  min="1"
                  max="14"
                  value={targetHour}
                  onChange={(e) => setTargetHour(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300">Target Efficiency %</label>
                <input
                  type="number"
                  min="30"
                  max="100"
                  value={targetEffi}
                  onChange={(e) => setTargetEffi(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>

            {/* Manpower Breakdown */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-2">
                Floor Manpower Allocation ({qualityCount + ironCount + suckerCount + polyCount + packingCount} Total)
              </label>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <span className="text-[10px] text-slate-400">Quality Checker</span>
                  <input
                    type="number"
                    value={qualityCount}
                    onChange={(e) => setQualityCount(Number(e.target.value))}
                    className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400">Iron Men</span>
                  <input
                    type="number"
                    value={ironCount}
                    onChange={(e) => setIronCount(Number(e.target.value))}
                    className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400">Sucker Men</span>
                  <input
                    type="number"
                    value={suckerCount}
                    onChange={(e) => setSuckerCount(Number(e.target.value))}
                    className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400">Poly Men</span>
                  <input
                    type="number"
                    value={polyCount}
                    onChange={(e) => setPolyCount(Number(e.target.value))}
                    className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400">Packing Men</span>
                  <input
                    type="number"
                    value={packingCount}
                    onChange={(e) => setPackingCount(Number(e.target.value))}
                    className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Balance Pipeline Card & Hourly Breakdown */}
        <div className="lg:col-span-8 space-y-4">
          {/* Live Pipeline Balance Card */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4 dark:border-blue-900/60 dark:bg-blue-950/20">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Booked Qty</span>
              <p className="mt-0.5 text-sm font-extrabold text-slate-800 dark:text-slate-100">
                {orderQty.toLocaleString()} pcs
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Sewing Output</span>
              <p className="mt-0.5 text-sm font-extrabold text-blue-700 dark:text-blue-400">
                {sewingQty.toLocaleString()}
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Wash Received</span>
              <p className="mt-0.5 text-sm font-extrabold text-indigo-700 dark:text-indigo-400">
                {washRcvd.toLocaleString()}
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Fin. Input</span>
              <p className="mt-0.5 text-sm font-extrabold text-teal-700 dark:text-teal-400">
                {finInput.toLocaleString()}
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Packed Carton</span>
              <p className="mt-0.5 text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                {finQty.toLocaleString()}
              </p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Finishing WIP
              </span>
              <p className="mt-0.5 text-sm font-black text-amber-600 dark:text-amber-300">
                {finishingWip.toLocaleString()} pcs
              </p>
            </div>
          </div>

          {/* Hourly Manpower Spread Grid */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Hourly Manpower Slot Grid (Target Working Hours: {targetHour}h)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                    <th className="py-2 px-2">Slot</th>
                    <th className="py-2 px-2">Quality</th>
                    <th className="py-2 px-2">Iron Man</th>
                    <th className="py-2 px-2">Sucker Man</th>
                    <th className="py-2 px-2">Poly Man</th>
                    <th className="py-2 px-2">Packing Man</th>
                    <th className="py-2 px-2">Total MP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {hours.map((h) => (
                    <tr key={h} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="py-1.5 px-2 font-mono font-bold text-blue-600">Hr-{h}</td>
                      <td className="py-1.5 px-2">{qualityCount}</td>
                      <td className="py-1.5 px-2">{ironCount}</td>
                      <td className="py-1.5 px-2">{suckerCount}</td>
                      <td className="py-1.5 px-2">{polyCount}</td>
                      <td className="py-1.5 px-2">{packingCount}</td>
                      <td className="py-1.5 px-2 font-bold text-slate-800 dark:text-slate-200">
                        {qualityCount + ironCount + suckerCount + polyCount + packingCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* PO Allocation Section */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Active Purchase Order Allocations</h3>
            <p className="text-xs text-slate-400">PO production share, required hours, target per hour, and SMV</p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            <span>Add PO Allocation</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <th className="py-2.5 px-3">SL</th>
                <th className="py-2.5 px-3">Buyer Name</th>
                <th className="py-2.5 px-3">Style No</th>
                <th className="py-2.5 px-3">PO Number</th>
                <th className="py-2.5 px-3 text-right">Order Qty</th>
                <th className="py-2.5 px-3 text-right">SMV</th>
                <th className="py-2.5 px-3 text-right">Day Target</th>
                <th className="py-2.5 px-3 text-right">Tgt/Hour</th>
                <th className="py-2.5 px-3 text-center">Req Hr</th>
                <th className="py-2.5 px-3 text-center">Tgt Effi %</th>
                <th className="py-2.5 px-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {allocations.map((a, idx) => (
                <tr key={a.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">{a.buyer}</td>
                  <td className="py-2.5 px-3 font-semibold text-blue-600 dark:text-blue-400">{a.styleNo}</td>
                  <td className="py-2.5 px-3 font-mono">{a.poNo}</td>
                  <td className="py-2.5 px-3 text-right">{a.orderQty.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-mono">{a.smv}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white">
                    {a.dayTarget.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-blue-600">{a.targetPerHour}</td>
                  <td className="py-2.5 px-3 text-center font-mono">{a.reqHour}h</td>
                  <td className="py-2.5 px-3 text-center font-bold text-emerald-600">{a.effi}%</td>
                  <td className="py-2.5 px-3 text-slate-500">{a.remarks}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 font-bold bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40">
                <td colSpan={6} className="py-2.5 px-3 text-right">
                  Total Day Finishing Target:
                </td>
                <td className="py-2.5 px-3 text-right text-sm text-blue-600 dark:text-blue-400">
                  {allocations.reduce((acc, a) => acc + a.dayTarget, 0).toLocaleString()} pcs
                </td>
                <td colSpan={4}></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Modal: Add PO Allocation */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b pb-2">
              Add Finishing Allocation
            </h3>
            <form onSubmit={handleAddAllocation} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-medium">Buyer</label>
                <input
                  type="text"
                  required
                  value={newBuyer}
                  onChange={(e) => setNewBuyer(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium">Style No</label>
                <input
                  type="text"
                  required
                  value={newStyle}
                  onChange={(e) => setNewStyle(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium">PO Number</label>
                <input
                  type="text"
                  required
                  value={newPo}
                  onChange={(e) => setNewPo(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium">Day Target (Pcs)</label>
                <input
                  type="number"
                  required
                  value={newDayTarget}
                  onChange={(e) => setNewDayTarget(Number(e.target.value))}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded border px-3 py-1.5"
                >
                  Cancel
                </button>
                <button type="submit" className="rounded bg-blue-600 px-3 py-1.5 font-bold text-white">
                  Add Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
