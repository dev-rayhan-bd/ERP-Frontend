'use client';

import React, { useState } from 'react';
import { Merge, Plus, Layers, X, Check } from 'lucide-react';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';

interface POItem {
  id: string;
  poNo: string;
  buyer: string;
  styleNo: string;
  orderQty: number;
  shipDate: string;
}

export default function PoCombineClient({ initialPos }: { initialPos: any[] }) {
  const [batches, setBatches] = useState([
    {
      jobNo: '26-AU-0001',
      buyer: 'AURORA TEXTILES',
      styleNo: 'PU0481UOAY17',
      pos: ['PO-2026-00412', 'PO-2026-00413'],
      combinedQty: 50000,
      status: 'Combined for Knitting',
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [jobNo, setJobNo] = useState('26-AU-0002');
  const [buyer, setBuyer] = useState('AURORA TEXTILES');
  const [styleNo, setStyleNo] = useState('PU0481UOAY17');
  const [selectedPos, setSelectedPos] = useState<string[]>([]);
  const [batchStatus, setBatchStatus] = useState('Combined for Knitting');

  const availablePos = [
    { poNo: 'PO-2026-00414', orderQty: 15000 },
    { poNo: 'PO-2026-00415', orderQty: 20000 },
    { poNo: 'PO-2026-00416', orderQty: 18000 },
  ];

  const handleTogglePo = (poNo: string) => {
    setSelectedPos((prev) =>
      prev.includes(poNo) ? prev.filter((p) => p !== poNo) : [...prev, poNo]
    );
  };

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPos.length === 0) {
      alert('Please select at least one PO to combine.');
      return;
    }

    const totalQty = selectedPos.reduce((sum, pNo) => {
      const found = availablePos.find((ap) => ap.poNo === pNo);
      return sum + (found ? found.orderQty : 10000);
    }, 0);

    const newBatch = {
      jobNo,
      buyer,
      styleNo,
      pos: selectedPos,
      combinedQty: totalQty,
      status: batchStatus,
    };

    setBatches([newBatch, ...batches]);
    setIsModalOpen(false);
    setSelectedPos([]);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Purchase Order Combine (Job PO)</h1>
          <p className="text-xs text-slate-500">
            Consolidate multiple POs sharing identical fabric/color specifications for batch cutting & procurement.
          </p>
        </div>
        <MotionButton
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center space-x-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Create Combined Job PO</span>
        </MotionButton>
      </div>

      {/* Main Batches Card */}
      <MotionCard className="rounded-xl border border-slate-200 bg-white shadow-sm p-6 space-y-4">
        <div className="flex items-center space-x-3 text-slate-800">
          <Merge className="h-5 w-5 text-indigo-600" />
          <h2 className="text-sm font-bold">Consolidated Job PO Batches</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
              <tr>
                <th className="py-2.5 px-3">Job No</th>
                <th className="py-2.5 px-3">Buyer</th>
                <th className="py-2.5 px-3">Style No</th>
                <th className="py-2.5 px-3">Consolidated POs</th>
                <th className="py-2.5 px-3 text-right">Combined Qty</th>
                <th className="py-2.5 px-3 text-center">Batch Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {batches.map((b, idx) => (
                <MotionTableRow key={idx} index={idx} className="hover:bg-slate-50/50">
                  <td className="py-2.5 px-3 font-mono font-bold text-indigo-600">{b.jobNo}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{b.buyer}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-700">{b.styleNo}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-500">{b.pos.join(', ')}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                    {b.combinedQty.toLocaleString()} Pcs
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700 ring-1 ring-inset ring-blue-600/20">
                      {b.status}
                    </span>
                  </td>
                </MotionTableRow>
              ))}
            </tbody>
          </table>
        </div>
      </MotionCard>

      {/* Modal Dialog Form */}
      <AnimatedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-lg">
          <div className="w-full rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50">
              <div className="flex items-center space-x-2">
                <Merge className="h-5 w-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Create Combined Job PO Batch</h3>
              </div>
              <MotionButton
                onClick={() => setIsModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
              >
                <X className="h-5 w-5" />
              </MotionButton>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateBatch} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Generated Job Number</label>
                <input
                  type="text"
                  value={jobNo}
                  onChange={(e) => setJobNo(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-3 font-mono font-bold text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Buyer</label>
                  <select
                    value={buyer}
                    onChange={(e) => setBuyer(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-2 font-medium text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option>AURORA TEXTILES</option>
                    <option>ZENITH APPAREL CO.</option>
                    <option>VANGUARD FASHION LTD.</option>
                    <option>SUMMIT WEAR INC.</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Style Number</label>
                  <select
                    value={styleNo}
                    onChange={(e) => setStyleNo(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-2 font-mono font-medium text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option>PU0481UOAY17</option>
                    <option>1702-12</option>
                    <option>SET-PJ-2026</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Purchase Orders to Combine</label>
                <div className="space-y-2 border border-slate-200 rounded-lg p-3 bg-slate-50 max-h-40 overflow-y-auto">
                  {availablePos.map((po) => {
                    const isSelected = selectedPos.includes(po.poNo);
                    return (
                      <div
                        key={po.poNo}
                        onClick={() => handleTogglePo(po.poNo)}
                        className={`flex items-center justify-between p-2 rounded border cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-blue-50 border-blue-500 text-blue-900 font-bold'
                            : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="font-mono">{po.poNo}</span>
                        </div>
                        <span className="font-semibold">{po.orderQty.toLocaleString()} Pcs</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Initial Batch Operation Status</label>
                <select
                  value={batchStatus}
                  onChange={(e) => setBatchStatus(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-2 font-medium text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option>Combined for Knitting</option>
                  <option>Combined for Dyeing</option>
                  <option>Combined for Cutting Lay</option>
                  <option>Combined for Bulk Procurement</option>
                </select>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
                <MotionButton
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </MotionButton>
                <MotionButton
                  type="submit"
                  className="rounded bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-blue-700 transition-colors"
                >
                  Confirm & Combine
                </MotionButton>
              </div>
            </form>
          </div>
      </AnimatedModal>
    </div>
  );
}
