'use client';

import React, { useEffect, useState } from 'react';
import { Activity, Scissors, Layers, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api-client';

export default function FactoryStatusPage() {
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);

  useEffect(() => {
    api
      .get<any[]>('/merchandising/purchase-orders?limit=5')
      .then((res) => setPurchaseOrders(res.data || []))
      .catch(() => undefined);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Factory Production Status Pipeline (7-Stage Reconciliation)
          </h1>
          <p className="text-xs text-slate-500">
            End-to-End manufacturing pipeline: Order Entry &rarr; Cutting &rarr; Print &rarr; Embroidery &rarr; Sewing &rarr; Finishing &rarr; Shipment.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200">
              <tr>
                <th className="py-2.5 px-3 border-r border-slate-200 dark:border-slate-700">Order / Style Info</th>
                <th colSpan={3} className="py-2.5 px-3 text-center bg-blue-50 dark:bg-blue-950/40 border-r border-slate-200 dark:border-slate-700">
                  Cutting
                </th>
                <th colSpan={2} className="py-2.5 px-3 text-center bg-purple-50 dark:bg-purple-950/40 border-r border-slate-200 dark:border-slate-700">
                  Embellishment (Print/Emb)
                </th>
                <th colSpan={3} className="py-2.5 px-3 text-center bg-amber-50 dark:bg-amber-950/40 border-r border-slate-200 dark:border-slate-700">
                  Sewing Floor
                </th>
                <th colSpan={3} className="py-2.5 px-3 text-center bg-emerald-50 dark:bg-emerald-950/40 border-r border-slate-200 dark:border-slate-700">
                  Finishing & Packing
                </th>
                <th className="py-2.5 px-3 text-center bg-slate-200 dark:bg-slate-700">Shipment</th>
              </tr>
              <tr className="border-t border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <th className="py-2 px-3 border-r border-slate-200 dark:border-slate-700">PO & Buyer</th>
                <th className="py-2 px-2 text-right bg-blue-50/50 dark:bg-blue-950/20">Plan Cut</th>
                <th className="py-2 px-2 text-right bg-blue-50/50 dark:bg-blue-950/20">Actual Cut</th>
                <th className="py-2 px-2 text-right bg-blue-50/50 dark:bg-blue-950/20 border-r border-slate-200 dark:border-slate-700">Cut Bal</th>

                <th className="py-2 px-2 text-right bg-purple-50/50 dark:bg-purple-950/20">Sent</th>
                <th className="py-2 px-2 text-right bg-purple-50/50 dark:bg-purple-950/20 border-r border-slate-200 dark:border-slate-700">Recv</th>

                <th className="py-2 px-2 text-right bg-amber-50/50 dark:bg-amber-950/20">Input</th>
                <th className="py-2 px-2 text-right bg-amber-50/50 dark:bg-amber-950/20">Output</th>
                <th className="py-2 px-2 text-right bg-amber-50/50 dark:bg-amber-950/20 border-r border-slate-200 dark:border-slate-700">Line WIP</th>

                <th className="py-2 px-2 text-right bg-emerald-50/50 dark:bg-emerald-950/20">Inward</th>
                <th className="py-2 px-2 text-right bg-emerald-50/50 dark:bg-emerald-950/20">Packed</th>
                <th className="py-2 px-2 text-right bg-emerald-50/50 dark:bg-emerald-950/20 border-r border-slate-200 dark:border-slate-700">Fin WIP</th>

                <th className="py-2 px-2 text-right bg-slate-100 dark:bg-slate-800">Ship Bal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {purchaseOrders.map((po) => {
                const planCut = Math.floor(po.orderQty * 1.03); // 3% excess
                const actualCut = Math.floor(planCut * 0.95);
                const cutBal = planCut - actualCut;

                const embSent = actualCut;
                const embRecv = actualCut;

                const sewInput = Math.floor(actualCut * 0.88);
                const sewOutput = Math.floor(sewInput * 0.92);
                const lineWip = sewInput - sewOutput;

                const finInward = sewOutput;
                const packed = Math.floor(finInward * 0.85);
                const finWip = finInward - packed;

                const shipBal = po.orderQty - packed;

                return (
                  <tr key={po.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 border-r border-slate-200 dark:border-slate-700">
                      <div className="font-bold text-blue-600 font-mono">{po.poNo}</div>
                      <div className="text-[10px] text-slate-400">{po.buyer.name} | {po.style.styleNo}</div>
                    </td>

                    {/* Cutting */}
                    <td className="py-2.5 px-2 text-right font-medium">{planCut.toLocaleString()}</td>
                    <td className="py-2.5 px-2 text-right font-bold text-slate-900 dark:text-white">{actualCut.toLocaleString()}</td>
                    <td className="py-2.5 px-2 text-right font-semibold text-red-500 border-r border-slate-200 dark:border-slate-700">{cutBal.toLocaleString()}</td>

                    {/* Embellishment */}
                    <td className="py-2.5 px-2 text-right">{embSent.toLocaleString()}</td>
                    <td className="py-2.5 px-2 text-right border-r border-slate-200 dark:border-slate-700">{embRecv.toLocaleString()}</td>

                    {/* Sewing */}
                    <td className="py-2.5 px-2 text-right">{sewInput.toLocaleString()}</td>
                    <td className="py-2.5 px-2 text-right font-bold text-emerald-600">{sewOutput.toLocaleString()}</td>
                    <td className="py-2.5 px-2 text-right font-semibold text-amber-600 border-r border-slate-200 dark:border-slate-700">{lineWip.toLocaleString()}</td>

                    {/* Finishing */}
                    <td className="py-2.5 px-2 text-right">{finInward.toLocaleString()}</td>
                    <td className="py-2.5 px-2 text-right font-bold text-emerald-600">{packed.toLocaleString()}</td>
                    <td className="py-2.5 px-2 text-right font-semibold text-amber-600 border-r border-slate-200 dark:border-slate-700">{finWip.toLocaleString()}</td>

                    {/* Shipment */}
                    <td className="py-2.5 px-2 text-right font-bold text-slate-900 dark:text-white">{shipBal.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
