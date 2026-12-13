'use client';

import React, { useEffect, useState } from 'react';
import { Plus, X, Scissors } from 'lucide-react';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api } from '@/lib/api-client';

export default function CuttingTargetClient() {
  const [allocations, setAllocations] = useState([
    {
      tableNo: 'Table-01',
      buyer: 'AURORA TEXTILES',
      styleNo: 'PU0481UOAY17',
      poNo: 'PO-2026-00412',
      orderQty: 25000,
      cutBalance: 1250,
      dayTarget: 2400,
      status: 'Running',
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tableNo, setTableNo] = useState('Table-02');
  const [buyer, setBuyer] = useState('ZENITH APPAREL CO.');
  const [styleNo, setStyleNo] = useState('1702-12');
  const [poNo, setPoNo] = useState('PO-2026-00413');
  const [orderQty, setOrderQty] = useState(20000);
  const [cutBalance, setCutBalance] = useState(1500);
  const [dayTarget, setDayTarget] = useState(2100);

  useEffect(() => {
    api
      .get<Array<{
        tableNo: string;
        buyerName: string;
        styleNo: string;
        poNo: string;
        orderQty: number;
        cutBalance: number;
        dayTarget: number;
        status: string;
      }>>('/production/cutting-targets?limit=100')
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setAllocations(
            res.data.map((r) => ({
              tableNo: r.tableNo,
              buyer: r.buyerName,
              styleNo: r.styleNo,
              poNo: r.poNo,
              orderQty: r.orderQty,
              cutBalance: r.cutBalance,
              dayTarget: r.dayTarget,
              status: r.status,
            }))
          );
        }
      })
      .catch(() => undefined);
  }, []);

  const handleAddAllocation = async (e: React.FormEvent) => {
    e.preventDefault();
    const newAllocation = {
      tableNo,
      buyer,
      styleNo,
      poNo,
      orderQty: Number(orderQty),
      cutBalance: Number(cutBalance),
      dayTarget: Number(dayTarget),
      status: 'Running',
    };
    setAllocations([...allocations, newAllocation]);
    setIsModalOpen(false);
    await api
      .post('/production/cutting-targets', {
        tableNo,
        buyerName: buyer,
        styleNo,
        poNo,
        orderQty: Number(orderQty),
        cutBalance: Number(cutBalance),
        dayTarget: Number(dayTarget),
      })
      .catch(() => undefined);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Daily Cutting Target & Manpower Set</h1>
          <p className="text-xs text-slate-500">
            Cutting table allocation, marker planning, lay quantity, cutting SMV, and cut balance tracking.
          </p>
        </div>
        <MotionButton
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center space-x-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>New Cutting Allocation</span>
        </MotionButton>
      </div>

      <MotionCard className="rounded-xl border border-slate-200 bg-white shadow-sm p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
              <tr>
                <th className="py-2.5 px-3">Table No</th>
                <th className="py-2.5 px-3">Buyer</th>
                <th className="py-2.5 px-3">Style No</th>
                <th className="py-2.5 px-3">PO No</th>
                <th className="py-2.5 px-3 text-right">Order Qty</th>
                <th className="py-2.5 px-3 text-right">Cut Balance</th>
                <th className="py-2.5 px-3 text-right">Day Target</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allocations.map((a, idx) => (
                <MotionTableRow key={idx} index={idx} className="hover:bg-slate-50/50">
                  <td className="py-2.5 px-3 font-bold font-mono text-slate-900">{a.tableNo}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{a.buyer}</td>
                  <td className="py-2.5 px-3 font-mono">{a.styleNo}</td>
                  <td className="py-2.5 px-3 font-mono">{a.poNo}</td>
                  <td className="py-2.5 px-3 text-right font-medium">{a.orderQty.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-red-500">{a.cutBalance.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-emerald-600">{a.dayTarget.toLocaleString()} Pcs</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="inline-flex items-center rounded bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[10px] font-bold">
                      {a.status}
                    </span>
                  </td>
                </MotionTableRow>
              ))}
            </tbody>
          </table>
        </div>
      </MotionCard>

      <AnimatedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-md">
          <div className="w-full rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Add Cutting Table Allocation</h3>
              <MotionButton onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </MotionButton>
            </div>
            <form onSubmit={handleAddAllocation} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Cutting Table</label>
                  <input
                    type="text"
                    value={tableNo}
                    onChange={(e) => setTableNo(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Buyer</label>
                  <select
                    value={buyer}
                    onChange={(e) => setBuyer(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-2"
                  >
                    <option>AURORA TEXTILES</option>
                    <option>ZENITH APPAREL CO.</option>
                    <option>VANGUARD FASHION LTD.</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Style No</label>
                  <input
                    type="text"
                    value={styleNo}
                    onChange={(e) => setStyleNo(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-mono font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">PO No</label>
                  <input
                    type="text"
                    value={poNo}
                    onChange={(e) => setPoNo(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-mono font-bold"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Order Qty</label>
                  <input
                    type="number"
                    value={orderQty}
                    onChange={(e) => setOrderQty(Number(e.target.value))}
                    className="w-full h-8 rounded border border-slate-300 px-3"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Cut Bal</label>
                  <input
                    type="number"
                    value={cutBalance}
                    onChange={(e) => setCutBalance(Number(e.target.value))}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-bold text-red-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Day Target</label>
                  <input
                    type="number"
                    value={dayTarget}
                    onChange={(e) => setDayTarget(Number(e.target.value))}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-bold text-emerald-600"
                    required
                  />
                </div>
              </div>
              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
                <MotionButton
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </MotionButton>
                <MotionButton
                  type="submit"
                  className="rounded bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-blue-700"
                >
                  Save Allocation
                </MotionButton>
              </div>
            </form>
          </div>
      </AnimatedModal>
    </div>
  );
}
