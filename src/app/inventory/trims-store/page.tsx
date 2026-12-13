'use client';

import React, { useEffect, useState } from 'react';
import { Tags, Plus, X, Loader2, Printer, FileSpreadsheet, ArrowDownToLine, ArrowUpFromLine, AlertCircle } from 'lucide-react';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api, ApiClientError } from '@/lib/api-client';
import { downloadGarmentsExcel, printGarmentsReport, type GarmentsReportConfig } from '@/lib/erp-export';

interface TrimsItem {
  id: string;
  itemCode: string;
  itemName: string;
  category: string;
  buyerName: string;
  poNo: string;
  uom: string;
  receivedQty: number;
  issuedQty: number;
  balanceQty: number;
  reorderQty: number;
  binLocation: string;
  status: string;
}

export default function TrimsStorePage() {
  const [items, setItems] = useState<TrimsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [adjustTarget, setAdjustTarget] = useState<{ item: TrimsItem; mode: 'issue' | 'receive' } | null>(null);
  const [deltaQty, setDeltaQty] = useState(50);
  const [errorMsg, setErrorMsg] = useState('');

  const [itemCode, setItemCode] = useState('');
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('Sewing Trims');
  const [buyerName, setBuyerName] = useState('AURORA TEXTILES');
  const [poNo, setPoNo] = useState('PO-2026-00412');
  const [uom, setUom] = useState('Pcs');
  const [receivedQty, setReceivedQty] = useState(5000);
  const [reorderQty, setReorderQty] = useState(500);
  const [binLocation, setBinLocation] = useState('Trims-Bin-08');

  useEffect(() => {
    api
      .get<Array<{
        id: string;
        skuCode: string;
        description: string;
        category: string;
        buyerName: string;
        poNo: string;
        uom: string;
        receivedQty: number;
        issuedQty: number;
        reorderLevel: number;
        binLocation?: string;
        status: string;
      }>>('/inventory/trims-skus?limit=100')
      .then((res) =>
        setItems(
          (res.data || []).map((t) => ({
            id: t.id,
            itemCode: t.skuCode,
            itemName: t.description,
            category: t.category,
            buyerName: t.buyerName,
            poNo: t.poNo,
            uom: t.uom,
            receivedQty: t.receivedQty,
            issuedQty: t.issuedQty,
            balanceQty: t.receivedQty - t.issuedQty,
            reorderQty: t.reorderLevel,
            binLocation: t.binLocation || '-',
            status: t.status,
          }))
        )
      )
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await api.post<{
        id: string;
        skuCode: string;
        description: string;
        category: string;
        buyerName: string;
        poNo: string;
        uom: string;
        receivedQty: number;
        issuedQty: number;
        reorderLevel: number;
        binLocation?: string;
        status: string;
      }>('/inventory/trims-skus', {
        skuCode: itemCode,
        description: itemName,
        category,
        buyerName,
        poNo,
        uom,
        receivedQty: Number(receivedQty),
        reorderLevel: Number(reorderQty),
        binLocation,
      });
      if (res.data) {
        const t = res.data;
        setItems((prev) => [
          {
            id: t.id,
            itemCode: t.skuCode,
            itemName: t.description,
            category: t.category,
            buyerName: t.buyerName,
            poNo: t.poNo,
            uom: t.uom,
            receivedQty: t.receivedQty,
            issuedQty: t.issuedQty,
            balanceQty: t.receivedQty - t.issuedQty,
            reorderQty: t.reorderLevel,
            binLocation: t.binLocation || '-',
            status: t.status,
          },
          ...prev,
        ]);
        setIsModalOpen(false);
        setItemCode('');
        setItemName('');
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to save trims item.');
    }
  };

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget || deltaQty <= 0) return;
    setErrorMsg('');
    try {
      const res = await api.post<{
        id: string;
        receivedQty: number;
        issuedQty: number;
        status: string;
      }>(`/inventory/trims-skus/${adjustTarget.item.id}/issue`, {
        quantity: Number(deltaQty),
      });
      if (res.data) {
        setItems((prev) =>
          prev.map((it) =>
            it.id === res.data.id
              ? {
                  ...it,
                  receivedQty: res.data.receivedQty,
                  issuedQty: res.data.issuedQty,
                  balanceQty: res.data.receivedQty - res.data.issuedQty,
                  status: res.data.status,
                }
              : it
          )
        );
        setAdjustTarget(null);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to update trims stock.');
    }
  };

  const buildReport = (): GarmentsReportConfig => ({
    headerTag: 'TRIMS & ACC STORE',
    periodLabel: 'Accessories & Packaging Store Ledger',
    subPeriodLabel: `SKUs: ${items.length}`,
    bannerTitle: 'TRIMS, THREAD, LABEL & CARTON INVENTORY LEDGER',
    alerts: [
      { label: 'Reorder Alerts', value: items.filter((i) => i.status !== 'Optimal').length, tone: 'yellow' },
    ],
    kpis: [
      { label: 'TOTAL TRIMS SKUs:', value: items.length, tone: 'cyan' },
      { label: 'OPTIMAL STOCK:', value: items.filter((i) => i.status === 'Optimal').length, tone: 'green' },
      { label: 'NEEDS REORDER:', value: items.filter((i) => i.status !== 'Optimal').length, tone: 'yellow' },
    ],
    columns: [
      { header: 'CODE', align: 'center' },
      { header: 'ITEM DESCRIPTION', align: 'left' },
      { header: 'CATEGORY', align: 'center' },
      { header: 'BUYER / PO', align: 'left' },
      { header: 'UOM', align: 'center' },
      { header: 'RECEIVED', align: 'right' },
      { header: 'ISSUED', align: 'right' },
      { header: 'BALANCE', align: 'right' },
      { header: 'STATUS', align: 'center' },
    ],
    rows: items.map((i) => ({
      rowTone: i.status !== 'Optimal' ? 'yellow' : 'normal',
      cellTones: { 7: 'cyan', 8: i.status === 'Optimal' ? 'green' : 'yellow' },
      cells: [i.itemCode, i.itemName, i.category, `${i.buyerName} (${i.poNo})`, i.uom, i.receivedQty.toLocaleString(), i.issuedQty.toLocaleString(), i.balanceQty.toLocaleString(), i.status],
    })),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Trims &amp; Accessories Store</h1>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-[#0b63f6]" />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Sewing threads, woven care/main labels, polybags, snap buttons &amp; 7-ply export cartons issue/receive ledger.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MotionButton
            type="button"
            onClick={() => downloadGarmentsExcel(buildReport(), 'Trims-Accessories-Store')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00a854] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#008f47]"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </MotionButton>
          <MotionButton
            type="button"
            onClick={() => printGarmentsReport(buildReport())}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-900"
          >
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </MotionButton>
          <MotionButton
            onClick={() => { setErrorMsg(''); setIsModalOpen(true); }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0952cc]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Trims SKU</span>
          </MotionButton>
        </div>
      </div>

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead>
            <tr className="border-b border-slate-200 bg-[#d8e6f8] font-bold text-[#0f172a] dark:border-slate-800 dark:bg-slate-800 dark:text-white">
              <th className="py-2.5 px-3">Item Code</th>
              <th className="py-2.5 px-3">Trims Description</th>
              <th className="py-2.5 px-3">Category</th>
              <th className="py-2.5 px-3">Buyer &amp; PO</th>
              <th className="py-2.5 px-3 text-right">Received</th>
              <th className="py-2.5 px-3 text-right">Issued</th>
              <th className="py-2.5 px-3 text-right">Balance</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((it, idx) => (
              <MotionTableRow key={it.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{it.itemCode}</td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold text-slate-900 dark:text-white">{it.itemName}</div>
                  <div className="text-[10px] text-slate-400">Bin: {it.binLocation}</div>
                </td>
                <td className="py-2.5 px-3 text-slate-500">{it.category}</td>
                <td className="py-2.5 px-3">
                  <div className="font-medium">{it.buyerName}</div>
                  <div className="font-mono text-[10px] text-slate-400">{it.poNo}</div>
                </td>
                <td className="py-2.5 px-3 text-right font-mono">{it.receivedQty.toLocaleString()} {it.uom}</td>
                <td className="py-2.5 px-3 text-right font-mono text-amber-600">{it.issuedQty.toLocaleString()} {it.uom}</td>
                <td className="py-2.5 px-3 text-right font-mono font-extrabold">{it.balanceQty.toLocaleString()} {it.uom}</td>
                <td className="py-2.5 px-3 text-center">
                  <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${it.status === 'Optimal' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {it.status}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-center">
                  <div className="inline-flex items-center gap-1">
                    <MotionButton onClick={() => { setErrorMsg(''); setDeltaQty(100); setAdjustTarget({ item: it, mode: 'receive' }); }} className="inline-flex items-center gap-0.5 rounded bg-blue-50 px-2 py-1 text-[10px] font-bold text-[#0b63f6] hover:bg-blue-100">
                      <ArrowDownToLine className="h-3 w-3" /> Rcv
                    </MotionButton>
                    <MotionButton onClick={() => { setErrorMsg(''); setDeltaQty(100); setAdjustTarget({ item: it, mode: 'issue' }); }} className="inline-flex items-center gap-0.5 rounded bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700 hover:bg-amber-100">
                      <ArrowUpFromLine className="h-3 w-3" /> Issue
                    </MotionButton>
                  </div>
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
              <Tags className="h-4 w-4 text-[#0b63f6]" />
              <h3 className="text-sm font-bold">Add Trims &amp; Accessories SKU</h3>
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
                <label className="block font-bold mb-1">SKU Code</label>
                <input type="text" placeholder="TRM-POLY-1215" value={itemCode} onChange={(e) => setItemCode(e.target.value)} className="w-full h-8 rounded border px-2.5 font-mono dark:bg-slate-800" required />
              </div>
              <div>
                <label className="block font-bold mb-1">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800">
                  <option value="Sewing Trims">Sewing Trims</option>
                  <option value="Labeling">Labeling</option>
                  <option value="Finishing Packing">Finishing Packing</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-bold mb-1">Item Description</label>
              <input type="text" placeholder="e.g. BOPP Self-Adhesive Polybag 12x15" value={itemName} onChange={(e) => setItemName(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-bold mb-1">Buyer</label>
                <input type="text" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required />
              </div>
              <div>
                <label className="block font-bold mb-1">PO No</label>
                <input type="text" value={poNo} onChange={(e) => setPoNo(e.target.value)} className="w-full h-8 rounded border px-2 font-mono dark:bg-slate-800" required />
              </div>
              <div>
                <label className="block font-bold mb-1">UOM</label>
                <select value={uom} onChange={(e) => setUom(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800">
                  <option value="Pcs">Pcs</option>
                  <option value="Cones">Cones</option>
                  <option value="Cartons">Cartons</option>
                  <option value="Gross">Gross</option>
                  <option value="Rolls">Rolls</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-bold mb-1">Initial Qty</label>
                <input type="number" value={receivedQty} onChange={(e) => setReceivedQty(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required />
              </div>
              <div>
                <label className="block font-bold mb-1">Reorder Level</label>
                <input type="number" value={reorderQty} onChange={(e) => setReorderQty(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" />
              </div>
              <div>
                <label className="block font-bold mb-1">Bin Location</label>
                <input type="text" value={binLocation} onChange={(e) => setBinLocation(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <MotionButton type="button" onClick={() => setIsModalOpen(false)} className="rounded-lg border px-4 py-2 font-semibold">Cancel</MotionButton>
              <MotionButton type="submit" className="rounded-lg bg-[#0b63f6] px-4 py-2 font-bold text-white">Save Trims SKU</MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>

      <AnimatedModal isOpen={Boolean(adjustTarget)} onClose={() => setAdjustTarget(null)} maxWidthClass="max-w-sm">
        {adjustTarget && (
          <div className="w-full rounded-2xl border bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold border-b pb-2">
              {adjustTarget.mode === 'receive' ? 'Receive Trims' : 'Issue to Floor'} — {adjustTarget.item.itemCode}
            </h3>
            <form onSubmit={handleAdjust} className="mt-3 space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Quantity ({adjustTarget.item.uom})</label>
                <input type="number" min="1" value={deltaQty} onChange={(e) => setDeltaQty(Number(e.target.value))} className="w-full h-9 rounded border px-3 font-bold dark:bg-slate-800" required />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <MotionButton type="button" onClick={() => setAdjustTarget(null)} className="rounded-lg border px-3 py-1.5 font-semibold">Cancel</MotionButton>
                <MotionButton type="submit" className="rounded-lg bg-[#0b63f6] px-4 py-1.5 font-bold text-white">Confirm</MotionButton>
              </div>
            </form>
          </div>
        )}
      </AnimatedModal>
    </div>
  );
}
