'use client';

import React, { useState, useEffect } from 'react';
import { Plus, X, Printer, FileSpreadsheet } from 'lucide-react';
import { api, ApiClientError } from '@/lib/api-client';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import {
  downloadGarmentsExcel,
  printGarmentsReport,
  type GarmentsReportConfig,
} from '@/lib/erp-export';

export default function PurchaseOrdersClient({
  initialPos,
  buyers,
  styles,
}: {
  initialPos: any[];
  buyers: any[];
  styles: any[];
}) {
  const [purchaseOrders, setPurchaseOrders] = useState(initialPos);
  const [errorMsg, setErrorMsg] = useState('');
  useEffect(() => {
    setPurchaseOrders(initialPos);
  }, [initialPos]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [poNo, setPoNo] = useState('');
  const [jobNo, setJobNo] = useState('26-AU-0003');
  const [buyerId, setBuyerId] = useState(buyers[0]?.id || '');
  const [styleId, setStyleId] = useState(styles[0]?.id || '');
  const [orderQty, setOrderQty] = useState(20000);
  const [unitPrice, setUnitPrice] = useState(3.45);
  const [shipmentDate, setShipmentDate] = useState('2026-12-20');

  useEffect(() => {
    if (!buyerId && buyers[0]?.id) setBuyerId(buyers[0].id);
  }, [buyers, buyerId]);
  useEffect(() => {
    if (!styleId && styles[0]?.id) setStyleId(styles[0].id);
  }, [styles, styleId]);

  const handleAddPo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!poNo) {
      alert('PO Number is required');
      return;
    }

    const selectedBuyer = buyers.find((b) => b.id === buyerId) || buyers[0] || { id: buyerId, name: 'AURORA TEXTILES' };
    const selectedStyle = styles.find((s) => s.id === styleId) || styles[0] || { id: styleId, styleNo: 'PU0481UOAY17' };
    const tempId = Math.random().toString();

    const payload = {
      buyerId: selectedBuyer.id || buyerId,
      styleId: selectedStyle.id || styleId,
      poNo,
      jobNo,
      orderQty: Number(orderQty),
      unitPrice: Number(unitPrice),
      shipmentDate,
    };

    const newPo = {
      id: tempId,
      ...payload,
      shipmentDate: new Date(shipmentDate),
      status: 'Confirmed',
      buyer: selectedBuyer,
      style: selectedStyle,
      colorBreakdowns: [
        { colorName: 'NAVY', sizeLabel: 'M', quantity: Math.floor(Number(orderQty) / 2) },
        { colorName: 'NAVY', sizeLabel: 'L', quantity: Math.ceil(Number(orderQty) / 2) },
      ],
    };

    setErrorMsg('');
    setPurchaseOrders((prev) => [newPo, ...prev]);
    setIsModalOpen(false);
    setPoNo('');

    try {
      const json = await api.post('/merchandising/purchase-orders', {
        ...payload,
        orderDate: new Date().toISOString(),
      });
      if (json.data) {
        setPurchaseOrders((prev) => prev.map((p) => (p.id === tempId ? json.data : p)));
      }
    } catch (err) {
      setPurchaseOrders((prev) => prev.filter((p) => p.id !== tempId));
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to save Purchase Order.');
    }
  };

  const buildPoSummaryReport = (): GarmentsReportConfig => {
    const totalQty = purchaseOrders.reduce((s, p) => s + Number(p.orderQty || 0), 0);
    const totalFob = purchaseOrders.reduce((s, p) => s + Number(p.orderQty || 0) * Number(p.unitPrice || 0), 0);
    const confirmedCount = purchaseOrders.filter((p) => p.status === 'Confirmed').length;
    return {
      headerTag: 'ORDER BOOKING',
      periodLabel: `Total POs: ${purchaseOrders.length}`,
      subPeriodLabel: `Confirmed: ${confirmedCount}`,
      bannerTitle: 'PURCHASE ORDER & SHIPMENT SUMMARY',
      alerts: [{ label: 'Pending / Draft POs', value: purchaseOrders.length - confirmedCount, tone: 'yellow' }],
      kpis: [
        { label: 'TOTAL ORDER QTY (PCS):', value: totalQty.toLocaleString(), tone: 'cyan' },
        { label: 'Total NO of PO', value: purchaseOrders.length, tone: 'magenta' },
        { label: 'Total FOB Value ($)', value: `$${totalFob.toLocaleString()}`, tone: 'green' },
      ],
      columns: [
        { header: 'SL', align: 'center' },
        { header: 'ORDER NO (PO)', align: 'center' },
        { header: 'JOB NO', align: 'center' },
        { header: 'BUYER NAME', align: 'left' },
        { header: 'STYLE NO', align: 'center' },
        { header: 'ORDER QTY', align: 'right' },
        { header: 'FOB ($)', align: 'right' },
        { header: 'TOTAL AMOUNT ($)', align: 'right' },
        { header: 'SHIPMENT DATE', align: 'center' },
        { header: 'STATUS', align: 'center' },
      ],
      rows: purchaseOrders.map((po, idx) => ({
        rowTone: po.status !== 'Confirmed' ? 'yellow' : 'normal',
        cellTones: { 7: 'cyan', 9: po.status === 'Confirmed' ? 'green' : 'yellow' },
        cells: [
          idx + 1,
          po.poNo,
          po.jobNo || '-',
          po.buyer?.name || '-',
          po.style?.styleNo || '-',
          Number(po.orderQty || 0).toLocaleString(),
          `$${Number(po.unitPrice || 0).toFixed(2)}`,
          `$${(Number(po.orderQty || 0) * Number(po.unitPrice || 0)).toLocaleString()}`,
          new Date(po.shipmentDate).toLocaleDateString('en-GB'),
          po.status,
        ],
      })),
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Purchase Order Entry & Tracking</h1>
          <p className="text-xs text-slate-500">
            Master PO registry, 2D Color-Size matrices, and work order allocations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MotionButton
            type="button"
            onClick={() => downloadGarmentsExcel(buildPoSummaryReport(), 'Purchase-Orders-Summary')}
            className="inline-flex items-center space-x-1.5 rounded-md bg-[#00a854] px-3 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-[#008f47]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Excel</span>
          </MotionButton>
          <MotionButton
            type="button"
            onClick={() => printGarmentsReport(buildPoSummaryReport())}
            className="inline-flex items-center space-x-1.5 rounded-md bg-slate-800 px-3 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-slate-900"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print</span>
          </MotionButton>
          <MotionButton
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center space-x-2 rounded-md bg-[#0b63f6] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-[#0952cc] transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New PO Entry</span>
          </MotionButton>
        </div>
      </div>

      <MotionCard className="rounded-lg border border-[#cbd5e1] bg-white shadow-2xs overflow-hidden">
        {errorMsg && (
          <div className="border-b border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#cbd5e1] bg-[#d8e6f8] font-bold text-[#0f172a]">
              <tr>
                <th className="py-3 px-4">PO Number</th>
                <th className="py-3 px-4">Job No</th>
                <th className="py-3 px-4">Buyer</th>
                <th className="py-3 px-4">Style No</th>
                <th className="py-3 px-4 text-right">Order Qty</th>
                <th className="py-3 px-4 text-right">FOB Price</th>
                <th className="py-3 px-4 text-right">Total Amount</th>
                <th className="py-3 px-4 text-center">Ship Date</th>
                <th className="py-3 px-4 text-center">Breakdown</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchaseOrders.map((po, idx) => {
                const totalAmount = Number(po.orderQty || 0) * Number(po.unitPrice || 0);
                return (
                  <MotionTableRow key={po.id} index={idx} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-bold text-blue-600 font-mono">{po.poNo}</td>
                    <td className="py-3 px-4 font-mono text-slate-500">{po.jobNo || '-'}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{po.buyer?.name || '-'}</td>
                    <td className="py-3 px-4 font-mono">{po.style?.styleNo || '-'}</td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900">
                      {Number(po.orderQty || 0).toLocaleString()} Pcs
                    </td>
                    <td className="py-3 px-4 text-right">${Number(po.unitPrice || 0).toFixed(2)}</td>
                    <td className="py-3 px-4 text-right font-semibold text-emerald-600">
                      ${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-center">{new Date(po.shipmentDate).toLocaleDateString()}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold">
                        {po.colorBreakdowns?.length || 0} Cells
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-0.5 text-[10px] font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                        {po.status}
                      </span>
                    </td>
                  </MotionTableRow>
                );
              })}
            </tbody>
          </table>
        </div>
      </MotionCard>

      <AnimatedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-lg">
        <div className="w-full rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50">
            <h3 className="text-sm font-bold text-slate-900">Purchase Order (PO) Entry Form</h3>
            <MotionButton onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </MotionButton>
          </div>
          <form onSubmit={handleAddPo} className="p-5 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">PO Number</label>
                <input
                  type="text"
                  placeholder="e.g. PO-2026-00501"
                  value={poNo}
                  onChange={(e) => setPoNo(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-3 uppercase font-mono font-bold"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Internal Job Sequence</label>
                <input
                  type="text"
                  value={jobNo}
                  onChange={(e) => setJobNo(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-3 font-mono font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Buyer</label>
                <select
                  value={buyerId}
                  onChange={(e) => setBuyerId(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-2 font-medium"
                >
                  {buyers.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Style Reference</label>
                <select
                  value={styleId}
                  onChange={(e) => setStyleId(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-2 font-mono font-medium"
                >
                  {styles.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.styleNo} - {s.productType}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Order Qty (Pcs)</label>
                <input
                  type="number"
                  value={orderQty}
                  onChange={(e) => setOrderQty(Number(e.target.value))}
                  className="w-full h-8 rounded border border-slate-300 px-3 font-bold"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Unit Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(Number(e.target.value))}
                  className="w-full h-8 rounded border border-slate-300 px-3 font-bold text-emerald-600"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Shipment Date</label>
                <input
                  type="date"
                  value={shipmentDate}
                  onChange={(e) => setShipmentDate(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-2 font-medium"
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
                Confirm PO Entry
              </MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>
    </div>
  );
}
