'use client';

import React, { useEffect, useState } from 'react';
import { Plus, X, Package } from 'lucide-react';
import { api } from '@/lib/api-client';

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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [poNo, setPoNo] = useState('');
  const [jobNo, setJobNo] = useState('26-AU-0003');
  const [buyerId, setBuyerId] = useState(buyers[0]?.id || '');
  const [styleId, setStyleId] = useState(styles[0]?.id || '');
  const [orderQty, setOrderQty] = useState(20000);
  const [unitPrice, setUnitPrice] = useState(3.45);
  const [shipmentDate, setShipmentDate] = useState('2026-12-20');

  useEffect(() => {
    setPurchaseOrders(initialPos);
  }, [initialPos]);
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
    } catch {}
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
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center space-x-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>New PO Entry</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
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
              {purchaseOrders.map((po) => {
                const totalAmount = po.orderQty * po.unitPrice;
                return (
                  <tr key={po.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-bold text-blue-600 font-mono">{po.poNo}</td>
                    <td className="py-3 px-4 font-mono text-slate-500">{po.jobNo || '-'}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{po.buyer.name}</td>
                    <td className="py-3 px-4 font-mono">{po.style.styleNo}</td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900">
                      {po.orderQty.toLocaleString()} Pcs
                    </td>
                    <td className="py-3 px-4 text-right">${po.unitPrice.toFixed(2)}</td>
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
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Dialog Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Purchase Order (PO) Entry Form</h3>
              <button onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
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
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-blue-700"
                >
                  Confirm PO Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
