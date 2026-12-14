'use client';

import React, { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { MotionButton, StaggerGrid, StaggerItem } from '@/components/MotionPrimitives';
import { api } from '@/lib/api-client';

interface WorkOrderRecord {
  id: string;
  woNumber: string;
  woType: string;
  supplierName: string;
  totalValueUsd: number;
  status: string;
}

export default function WorkOrdersPage() {
  const [workOrders, setWorkOrders] = useState<WorkOrderRecord[]>([]);

  useEffect(() => {
    api
      .get<WorkOrderRecord[]>('/merchandising/work-orders?limit=50')
      .then((res) => setWorkOrders(res.data || []))
      .catch(() => {});
  }, []);

  const workOrderTypes = [
    { name: 'PO Style Wise Fabric Work Order', desc: 'Direct shell & trim fabric booking', code: 'FAB' },
    { name: 'Block Fabric Work Order', desc: 'Advance bulk greige fabric commitment', code: 'BLK' },
    { name: 'Fabric Process Work Order', desc: 'Dyeing, compacting & finishing execution', code: 'PRC' },
    { name: 'Yarn Dyeing Work Order', desc: 'Yarn dye lots for engineered stripes', code: 'YDN' },
    { name: 'Yarn Twisting Work Order', desc: 'Special twist yarn procurement', code: 'YTW' },
    { name: 'Embellishment Work Order', desc: 'Screen print, embroidery & heat transfers', code: 'EMB' },
    { name: 'Accessories Work Order', desc: 'Sewing thread, buttons, zippers, poly, cartons', code: 'ACC' },
    { name: 'General Accessories Work Order', desc: 'Packaging consumables & store trims', code: 'GEN' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Procurement Work Orders (8 Specialized Types)</h1>
          <p className="text-xs text-slate-500">
            Generate fabric, trims, yarn dyeing, and embellishment work orders with 5-tier corporate sign-off blocks.
          </p>
        </div>
      </div>

      <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {workOrderTypes.map((wo, i) => (
          <StaggerItem
            key={i}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:border-blue-500 transition-colors space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="rounded bg-blue-50 dark:bg-blue-950 px-2 py-0.5 font-mono text-[10px] font-bold text-blue-600">
                WO-{wo.code}
              </span>
              <FileText className="h-4 w-4 text-slate-400" />
            </div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">{wo.name}</h3>
            <p className="text-[11px] text-slate-500">{wo.desc}</p>
            <MotionButton className="w-full mt-2 rounded bg-slate-100 dark:bg-slate-800 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white transition-colors">
              Open Requisition
            </MotionButton>
          </StaggerItem>
        ))}
      </StaggerGrid>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm overflow-x-auto">
        <h3 className="text-xs font-bold text-slate-900 dark:text-white mb-3">Issued Work Orders ({workOrders.length})</h3>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 font-semibold text-slate-600 dark:text-slate-300">
              <th className="py-2 px-3">WO Number</th>
              <th className="py-2 px-3">Type</th>
              <th className="py-2 px-3">Supplier</th>
              <th className="py-2 px-3 text-right">Value (USD)</th>
              <th className="py-2 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {workOrders.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-4 text-center text-slate-400">
                  No work orders issued yet.
                </td>
              </tr>
            ) : (
              workOrders.map((w) => (
                <tr key={w.id}>
                  <td className="py-2 px-3 font-mono font-bold text-blue-600">{w.woNumber}</td>
                  <td className="py-2 px-3">{w.woType}</td>
                  <td className="py-2 px-3 font-medium">{w.supplierName}</td>
                  <td className="py-2 px-3 text-right font-mono font-bold">${Number(w.totalValueUsd || 0).toLocaleString()}</td>
                  <td className="py-2 px-3 text-center font-semibold">{w.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
