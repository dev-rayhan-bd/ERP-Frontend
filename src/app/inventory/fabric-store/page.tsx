'use client';

import React, { useEffect, useState } from 'react';
import { Package, Plus, X, Loader2, Printer, FileSpreadsheet, ArrowDownToLine, ArrowUpFromLine, AlertCircle } from 'lucide-react';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api, ApiClientError } from '@/lib/api-client';
import { downloadGarmentsExcel, printGarmentsReport, type GarmentsReportConfig } from '@/lib/erp-export';

interface FabricItem {
  id: string;
  itemCode: string;
  buyerName: string;
  styleNo: string;
  fabricType: string;
  yarnCount: string;
  colorName: string;
  lotNo: string;
  gsm: number;
  receivedKg: number;
  issuedKg: number;
  balanceKg: number;
  reorderLevelKg: number;
  rackLocation: string;
  status: string;
}

export default function FabricStorePage() {
  const [items, setItems] = useState<FabricItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [adjustTarget, setAdjustTarget] = useState<{ item: FabricItem; mode: 'issue' | 'receive' } | null>(null);
  const [deltaKg, setDeltaKg] = useState(100);
  const [errorMsg, setErrorMsg] = useState('');

  const [itemCode, setItemCode] = useState('');
  const [buyerName, setBuyerName] = useState('AURORA TEXTILES');
  const [styleNo, setStyleNo] = useState('PU0481UOAY17');
  const [fabricType, setFabricType] = useState('Single Jersey 100% Cotton');
  const [yarnCount, setYarnCount] = useState('28/1 Combed');
  const [colorName, setColorName] = useState('Black');
  const [lotNo, setLotNo] = useState('');
  const [gsm, setGsm] = useState(180);
  const [receivedKg, setReceivedKg] = useState(1200);
  const [reorderLevelKg, setReorderLevelKg] = useState(300);
  const [rackLocation, setRackLocation] = useState('Fin-Rack-A2');

  useEffect(() => {
    api
      .get<Array<{
        id: string;
        itemCode: string;
        buyerName: string;
        styleNo: string;
        fabricType: string;
        yarnCount: string;
        color: string;
        dyeLotNo: string;
        gsm: number;
        receivedKg: number;
        issuedKg: number;
        reorderKg: number;
        rackLocation?: string;
        status: string;
      }>>('/inventory/fabric-lots?limit=100')
      .then((res) =>
        setItems(
          (res.data || []).map((f) => ({
            id: f.id,
            itemCode: f.itemCode,
            buyerName: f.buyerName,
            styleNo: f.styleNo,
            fabricType: f.fabricType,
            yarnCount: f.yarnCount,
            colorName: f.color,
            lotNo: f.dyeLotNo,
            gsm: f.gsm,
            receivedKg: f.receivedKg,
            issuedKg: f.issuedKg,
            balanceKg: f.receivedKg - f.issuedKg,
            reorderLevelKg: f.reorderKg,
            rackLocation: f.rackLocation || '-',
            status: f.status,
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
        itemCode: string;
        buyerName: string;
        styleNo: string;
        fabricType: string;
        yarnCount: string;
        color: string;
        dyeLotNo: string;
        gsm: number;
        receivedKg: number;
        issuedKg: number;
        reorderKg: number;
        rackLocation?: string;
        status: string;
      }>('/inventory/fabric-lots', {
        itemCode,
        buyerName,
        styleNo,
        fabricType,
        yarnCount,
        color: colorName,
        dyeLotNo: lotNo,
        gsm: Number(gsm),
        receivedKg: Number(receivedKg),
        reorderKg: Number(reorderLevelKg),
        rackLocation,
      });
      if (res.data) {
        const f = res.data;
        setItems((prev) => [
          {
            id: f.id,
            itemCode: f.itemCode,
            buyerName: f.buyerName,
            styleNo: f.styleNo,
            fabricType: f.fabricType,
            yarnCount: f.yarnCount,
            colorName: f.color,
            lotNo: f.dyeLotNo,
            gsm: f.gsm,
            receivedKg: f.receivedKg,
            issuedKg: f.issuedKg,
            balanceKg: f.receivedKg - f.issuedKg,
            reorderLevelKg: f.reorderKg,
            rackLocation: f.rackLocation || '-',
            status: f.status,
          },
          ...prev,
        ]);
        setIsModalOpen(false);
        setItemCode('');
        setLotNo('');
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to register fabric lot.');
    }
  };

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget || deltaKg <= 0) return;
    setErrorMsg('');
    try {
      const res = await api.post<{
        id: string;
        receivedKg: number;
        issuedKg: number;
        status: string;
      }>(`/inventory/fabric-lots/${adjustTarget.item.id}/issue`, {
        quantity: Number(deltaKg),
      });
      if (res.data) {
        setItems((prev) =>
          prev.map((it) =>
            it.id === res.data.id
              ? {
                  ...it,
                  receivedKg: res.data.receivedKg,
                  issuedKg: res.data.issuedKg,
                  balanceKg: res.data.receivedKg - res.data.issuedKg,
                  status: res.data.status,
                }
              : it
          )
        );
        setAdjustTarget(null);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to adjust fabric stock.');
    }
  };

  const totalRcv = items.reduce((s, i) => s + i.receivedKg, 0);
  const totalIss = items.reduce((s, i) => s + i.issuedKg, 0);
  const totalBal = items.reduce((s, i) => s + i.balanceKg, 0);

  const buildReport = (): GarmentsReportConfig => ({
    headerTag: 'FABRIC STORE',
    periodLabel: 'Finished & Grey Fabric Stock Ledger',
    subPeriodLabel: `Lots: ${items.length}`,
    bannerTitle: 'KNIT FABRIC & YARN STORE INVENTORY LEDGER',
    alerts: [
      { label: 'Low Stock Lots', value: items.filter((i) => i.status !== 'In Stock').length, tone: 'yellow' },
    ],
    kpis: [
      { label: 'TOTAL RECEIVED (KG):', value: totalRcv.toLocaleString(), tone: 'cyan' },
      { label: 'ISSUED TO CUTTING:', value: totalIss.toLocaleString(), tone: 'yellow' },
      { label: 'NET BALANCE (KG):', value: totalBal.toLocaleString(), tone: 'green' },
    ],
    columns: [
      { header: 'ITEM CODE', align: 'center' },
      { header: 'BUYER & STYLE', align: 'left' },
      { header: 'FABRIC CONSTRUCTION', align: 'left' },
      { header: 'COLOR / LOT', align: 'left' },
      { header: 'GSM', align: 'center' },
      { header: 'RCVD (KG)', align: 'right' },
      { header: 'ISSUED (KG)', align: 'right' },
      { header: 'BALANCE (KG)', align: 'right' },
      { header: 'RACK', align: 'center' },
      { header: 'STATUS', align: 'center' },
    ],
    rows: items.map((i) => ({
      rowTone: i.status !== 'In Stock' ? 'yellow' : 'normal',
      cellTones: { 7: 'cyan', 9: i.status === 'In Stock' ? 'green' : 'yellow' },
      cells: [
        i.itemCode,
        `${i.buyerName} (${i.styleNo})`,
        `${i.fabricType} (${i.yarnCount})`,
        `${i.colorName} / ${i.lotNo}`,
        i.gsm,
        i.receivedKg.toLocaleString(),
        i.issuedKg.toLocaleString(),
        i.balanceKg.toLocaleString(),
        i.rackLocation,
        i.status,
      ],
    })),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Fabric &amp; Yarn Store Ledger
            </h1>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-[#0b63f6]" />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Track finished knit fabric lots, GSM, dye batch numbers, cutting floor issues, and rack locations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MotionButton
            type="button"
            onClick={() => downloadGarmentsExcel(buildReport(), 'Fabric-Store-Inventory')}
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
            <span>Receive Fabric Lot</span>
          </MotionButton>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Total Received</div>
          <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{totalRcv.toLocaleString()} kg</div>
        </MotionCard>
        <MotionCard delay={0.05} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Issued to Cutting Floor</div>
          <div className="mt-1 text-lg font-extrabold text-amber-600">{totalIss.toLocaleString()} kg</div>
        </MotionCard>
        <MotionCard delay={0.1} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Closing Stock Balance</div>
          <div className="mt-1 text-lg font-extrabold text-emerald-600">{totalBal.toLocaleString()} kg</div>
        </MotionCard>
      </div>

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead>
            <tr className="border-b border-slate-200 bg-[#d8e6f8] font-bold text-[#0f172a] dark:border-slate-800 dark:bg-slate-800 dark:text-white">
              <th className="py-2.5 px-3">Code</th>
              <th className="py-2.5 px-3">Buyer &amp; Style</th>
              <th className="py-2.5 px-3">Fabric &amp; Yarn</th>
              <th className="py-2.5 px-3">Color &amp; Lot</th>
              <th className="py-2.5 px-3 text-center">GSM</th>
              <th className="py-2.5 px-3 text-right">Received</th>
              <th className="py-2.5 px-3 text-right">Issued</th>
              <th className="py-2.5 px-3 text-right">Balance</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-3 text-center">Stock Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((it, idx) => (
              <MotionTableRow key={it.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{it.itemCode}</td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold text-slate-900 dark:text-white">{it.buyerName}</div>
                  <div className="font-mono text-[10px] text-slate-400">{it.styleNo} &bull; {it.rackLocation}</div>
                </td>
                <td className="py-2.5 px-3">
                  <div className="font-medium">{it.fabricType}</div>
                  <div className="text-[10px] text-slate-400">{it.yarnCount}</div>
                </td>
                <td className="py-2.5 px-3">
                  <div>{it.colorName}</div>
                  <div className="font-mono text-[10px] text-slate-400">{it.lotNo}</div>
                </td>
                <td className="py-2.5 px-3 text-center font-mono">{it.gsm}</td>
                <td className="py-2.5 px-3 text-right font-mono">{it.receivedKg.toLocaleString()} kg</td>
                <td className="py-2.5 px-3 text-right font-mono text-amber-600">{it.issuedKg.toLocaleString()} kg</td>
                <td className="py-2.5 px-3 text-right font-mono font-extrabold">{it.balanceKg.toLocaleString()} kg</td>
                <td className="py-2.5 px-3 text-center">
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      it.status === 'In Stock'
                        ? 'bg-emerald-100 text-emerald-700'
                        : it.status === 'Low Stock'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {it.status}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-center">
                  <div className="inline-flex items-center gap-1">
                    <MotionButton
                      onClick={() => { setErrorMsg(''); setDeltaKg(100); setAdjustTarget({ item: it, mode: 'receive' }); }}
                      className="inline-flex items-center gap-0.5 rounded bg-blue-50 px-2 py-1 text-[10px] font-bold text-[#0b63f6] hover:bg-blue-100"
                    >
                      <ArrowDownToLine className="h-3 w-3" /> Rcv
                    </MotionButton>
                    <MotionButton
                      onClick={() => { setErrorMsg(''); setDeltaKg(100); setAdjustTarget({ item: it, mode: 'issue' }); }}
                      className="inline-flex items-center gap-0.5 rounded bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700 hover:bg-amber-100"
                    >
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
        <div className="w-full rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-[#0b63f6]" />
              <h3 className="text-sm font-bold">Receive New Fabric Lot</h3>
            </div>
            <MotionButton onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400">
              <X className="h-4 w-4" />
            </MotionButton>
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
                <label className="block font-bold mb-1">Item Code</label>
                <input type="text" placeholder="FAB-SJ-180-BLK" value={itemCode} onChange={(e) => setItemCode(e.target.value)} className="w-full h-8 rounded border px-2.5 font-mono dark:bg-slate-800" required />
              </div>
              <div>
                <label className="block font-bold mb-1">Dye Lot No</label>
                <input type="text" placeholder="DYE-LOT-9201" value={lotNo} onChange={(e) => setLotNo(e.target.value)} className="w-full h-8 rounded border px-2.5 font-mono dark:bg-slate-800" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">Buyer</label>
                <input type="text" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required />
              </div>
              <div>
                <label className="block font-bold mb-1">Style No</label>
                <input type="text" value={styleNo} onChange={(e) => setStyleNo(e.target.value)} className="w-full h-8 rounded border px-2.5 font-mono dark:bg-slate-800" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">Fabric Type</label>
                <input type="text" value={fabricType} onChange={(e) => setFabricType(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required />
              </div>
              <div>
                <label className="block font-bold mb-1">Yarn Count</label>
                <input type="text" value={yarnCount} onChange={(e) => setYarnCount(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required />
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className="block font-bold mb-1">Color</label>
                <input type="text" value={colorName} onChange={(e) => setColorName(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required />
              </div>
              <div>
                <label className="block font-bold mb-1">GSM</label>
                <input type="number" value={gsm} onChange={(e) => setGsm(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required />
              </div>
              <div>
                <label className="block font-bold mb-1">Received Kg</label>
                <input type="number" value={receivedKg} onChange={(e) => setReceivedKg(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required />
              </div>
              <div>
                <label className="block font-bold mb-1">Reorder Kg</label>
                <input type="number" value={reorderLevelKg} onChange={(e) => setReorderLevelKg(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" />
              </div>
            </div>
            <div>
              <label className="block font-bold mb-1">Rack / Bin Location</label>
              <input type="text" value={rackLocation} onChange={(e) => setRackLocation(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <MotionButton type="button" onClick={() => setIsModalOpen(false)} className="rounded-lg border px-4 py-2 font-semibold">Cancel</MotionButton>
              <MotionButton type="submit" className="rounded-lg bg-[#0b63f6] px-4 py-2 font-bold text-white">Save Fabric Lot</MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>

      <AnimatedModal isOpen={Boolean(adjustTarget)} onClose={() => setAdjustTarget(null)} maxWidthClass="max-w-sm">
        {adjustTarget && (
          <div className="w-full rounded-2xl border bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold border-b pb-2">
              {adjustTarget.mode === 'receive' ? 'GRN Receive' : 'Cutting Floor Issue'} — {adjustTarget.item.itemCode}
            </h3>
            <form onSubmit={handleAdjust} className="mt-3 space-y-3 text-xs">
              {errorMsg && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
              <div>
                <label className="block font-bold mb-1">Quantity (Kg)</label>
                <input type="number" min="1" value={deltaKg} onChange={(e) => setDeltaKg(Number(e.target.value))} className="w-full h-9 rounded border px-3 font-bold dark:bg-slate-800" required />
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
