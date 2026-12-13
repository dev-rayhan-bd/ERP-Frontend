'use client';

import React, { useEffect, useState } from 'react';
import { Ship, Plus, X, Loader2, Printer, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api, ApiClientError } from '@/lib/api-client';
import { downloadGarmentsExcel, printGarmentsReport, type GarmentsReportConfig } from '@/lib/erp-export';

interface ShipmentRow {
  id: string;
  shipmentNo: string;
  poNo: string;
  buyerName: string;
  styleNo: string;
  invoiceNo: string;
  exFactoryDate: string;
  vesselMode: string;
  blAwbNo: string | null;
  cartonsQty: number;
  shippedPcs: number;
  fobValueUsd: number;
  destination: string;
  status: string;
}

export default function ShipmentsPage() {
  const [rows, setRows] = useState<ShipmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [poNo, setPoNo] = useState('PO-2026-00412');
  const [buyerName, setBuyerName] = useState('AURORA TEXTILES');
  const [styleNo, setStyleNo] = useState('PU0481UOAY17');
  const [invoiceNo, setInvoiceNo] = useState('EXP-INV-2026-0412');
  const [exFactoryDate, setExFactoryDate] = useState('2026-12-22');
  const [vesselMode, setVesselMode] = useState('Sea');
  const [blAwbNo, setBlAwbNo] = useState('');
  const [cartonsQty, setCartonsQty] = useState(400);
  const [shippedPcs, setShippedPcs] = useState(10000);
  const [fobValueUsd, setFobValueUsd] = useState(74000);
  const [destination, setDestination] = useState('Hamburg, Germany');

  useEffect(() => {
    api
      .get<ShipmentRow[]>('/commercial/shipments')
      .then((res) => setRows(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await api.post<ShipmentRow>('/commercial/shipments', {
        poNo,
        buyerName,
        styleNo,
        invoiceNo,
        exFactoryDate,
        mode: vesselMode,
        blAwbNo,
        cartons: Number(cartonsQty),
        shippedPcs: Number(shippedPcs),
        fobUsd: Number(fobValueUsd),
        destinationPort: destination,
      });
      if (res.data) {
        setRows((prev) => [...prev, res.data]);
        setIsModalOpen(false);
        setBlAwbNo('');
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to create shipment.');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const res = await api.patch<ShipmentRow>(`/commercial/shipments/${id}`, { status });
      if (res.data) setRows((prev) => prev.map((r) => (r.id === id ? res.data : r)));
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to update status.');
    }
  };

  const buildReport = (): GarmentsReportConfig => ({
    headerTag: 'EXPORT SHIPMENT',
    periodLabel: 'Ex-Factory & Vessel Manifest',
    subPeriodLabel: `Bookings: ${rows.length}`,
    bannerTitle: 'GARMENTS EX-FACTORY PACKING LIST & SHIPMENT TRACKER',
    alerts: [{ label: 'Total Shipped FOB', value: `$${rows.reduce((s, r) => s + r.fobValueUsd, 0).toLocaleString()}`, tone: 'green' }],
    kpis: [
      { label: 'TOTAL CARTONS:', value: rows.reduce((s, r) => s + r.cartonsQty, 0).toLocaleString(), tone: 'cyan' },
      { label: 'TOTAL PCS:', value: rows.reduce((s, r) => s + r.shippedPcs, 0).toLocaleString(), tone: 'green' },
      { label: 'FOB VALUE ($):', value: `$${rows.reduce((s, r) => s + r.fobValueUsd, 0).toLocaleString()}`, tone: 'magenta' },
    ],
    columns: [
      { header: 'SHIPMENT NO', align: 'center' },
      { header: 'BUYER / PO', align: 'left' },
      { header: 'INVOICE / BL', align: 'left' },
      { header: 'EX-FACTORY', align: 'center' },
      { header: 'MODE', align: 'center' },
      { header: 'CARTONS', align: 'right' },
      { header: 'PCS', align: 'right' },
      { header: 'FOB ($)', align: 'right' },
      { header: 'PORT / DEST', align: 'left' },
      { header: 'STATUS', align: 'center' },
    ],
    rows: rows.map((r) => ({
      cellTones: { 7: 'cyan', 9: r.status === 'Delivered' ? 'green' : 'yellow' },
      cells: [
        r.shipmentNo,
        `${r.buyerName} (${r.poNo})`,
        `${r.invoiceNo} / ${r.blAwbNo || '-'}`,
        new Date(r.exFactoryDate).toLocaleDateString('en-GB'),
        r.vesselMode,
        r.cartonsQty,
        r.shippedPcs.toLocaleString(),
        `$${r.fobValueUsd.toLocaleString()}`,
        r.destination,
        r.status,
      ],
    })),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Shipment &amp; Packing Tracker</h1>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-[#0b63f6]" />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Chittagong port / Dhaka airport bookings, carton manifests, BL/AWB references, and FOB shipment status.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MotionButton type="button" onClick={() => downloadGarmentsExcel(buildReport(), 'Export-Shipments-Tracker')} className="inline-flex items-center gap-1.5 rounded-lg bg-[#00a854] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#008f47]">
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </MotionButton>
          <MotionButton type="button" onClick={() => printGarmentsReport(buildReport())} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-900">
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </MotionButton>
          <MotionButton onClick={() => { setErrorMsg(''); setIsModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0952cc]">
            <Plus className="h-4 w-4" />
            <span>Book Shipment</span>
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
              <th className="py-2.5 px-3">Shipment No</th>
              <th className="py-2.5 px-3">Buyer / Style / PO</th>
              <th className="py-2.5 px-3">Invoice &amp; BL/AWB</th>
              <th className="py-2.5 px-3 text-center">Ex-Factory</th>
              <th className="py-2.5 px-3 text-center">Mode</th>
              <th className="py-2.5 px-3 text-right">Cartons / Pcs</th>
              <th className="py-2.5 px-3 text-right">FOB ($ USD)</th>
              <th className="py-2.5 px-3">Destination</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r, idx) => (
              <MotionTableRow key={r.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{r.shipmentNo}</td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold">{r.buyerName}</div>
                  <div className="font-mono text-[10px] text-slate-400">{r.styleNo} ({r.poNo})</div>
                </td>
                <td className="py-2.5 px-3">
                  <div className="font-mono">{r.invoiceNo}</div>
                  <div className="font-mono text-[10px] text-slate-400">{r.blAwbNo || 'Pending BL'}</div>
                </td>
                <td className="py-2.5 px-3 text-center font-mono">{new Date(r.exFactoryDate).toLocaleDateString('en-GB')}</td>
                <td className="py-2.5 px-3 text-center font-bold">{r.vesselMode}</td>
                <td className="py-2.5 px-3 text-right font-mono">{r.cartonsQty} ctn / {r.shippedPcs.toLocaleString()} pcs</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-600">${r.fobValueUsd.toLocaleString()}</td>
                <td className="py-2.5 px-3">{r.destination}</td>
                <td className="py-2.5 px-3 text-center">
                  <select
                    value={r.status}
                    onChange={(e) => handleStatusChange(r.id, e.target.value)}
                    className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="Booked">Booked</option>
                    <option value="Stuffed">Stuffed</option>
                    <option value="On Vessel">On Vessel</option>
                    <option value="Delivered">Delivered</option>
                  </select>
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
              <Ship className="h-4 w-4 text-[#0b63f6]" />
              <h3 className="text-sm font-bold">Book Ex-Factory Shipment</h3>
            </div>
            <MotionButton onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400"><X className="h-4 w-4" /></MotionButton>
          </div>
          <form onSubmit={handleAdd} className="p-5 space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-2">
              <div><label className="block font-bold mb-1">PO No</label><input type="text" value={poNo} onChange={(e) => setPoNo(e.target.value)} className="w-full h-8 rounded border px-2 font-mono dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Buyer</label><input type="text" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Style No</label><input type="text" value={styleNo} onChange={(e) => setStyleNo(e.target.value)} className="w-full h-8 rounded border px-2 font-mono dark:bg-slate-800" required /></div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div><label className="block font-bold mb-1">Invoice No</label><input type="text" value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} className="w-full h-8 rounded border px-2 font-mono dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Ex-Factory Date</label><input type="date" value={exFactoryDate} onChange={(e) => setExFactoryDate(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
              <div>
                <label className="block font-bold mb-1">Mode</label>
                <select value={vesselMode} onChange={(e) => setVesselMode(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800">
                  <option value="Sea">Sea</option>
                  <option value="Air">Air</option>
                  <option value="Courier">Courier</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div><label className="block font-bold mb-1">Cartons</label><input type="number" value={cartonsQty} onChange={(e) => setCartonsQty(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Shipped Pcs</label><input type="number" value={shippedPcs} onChange={(e) => setShippedPcs(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">FOB ($ USD)</label><input type="number" value={fobValueUsd} onChange={(e) => setFobValueUsd(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block font-bold mb-1">BL / AWB No</label><input type="text" placeholder="Optional" value={blAwbNo} onChange={(e) => setBlAwbNo(e.target.value)} className="w-full h-8 rounded border px-2.5 font-mono dark:bg-slate-800" /></div>
              <div><label className="block font-bold mb-1">Destination Port</label><input type="text" value={destination} onChange={(e) => setDestination(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required /></div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <MotionButton type="button" onClick={() => setIsModalOpen(false)} className="rounded-lg border px-4 py-2 font-semibold">Cancel</MotionButton>
              <MotionButton type="submit" className="rounded-lg bg-[#0b63f6] px-4 py-2 font-bold text-white">Save Booking</MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>
    </div>
  );
}
