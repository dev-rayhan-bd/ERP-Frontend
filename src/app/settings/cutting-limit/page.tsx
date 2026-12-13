'use client';

import React, { useEffect, useState } from 'react';
import { Sliders, ShieldAlert, Plus, X } from 'lucide-react';
import { api } from '@/lib/api-client';

export default function CuttingLimitClient() {
  const [limits, setLimits] = useState([
    { buyer: 'AURORA TEXTILES', itemType: 'Basic T-Shirt', range: '1 - 10,000 Pcs', excess: '5.0%', shortShip: '3.0%' },
    { buyer: 'AURORA TEXTILES', itemType: 'Basic T-Shirt', range: '10,001 - 50,000 Pcs', excess: '3.0%', shortShip: '2.0%' },
    { buyer: 'ZENITH APPAREL CO.', itemType: 'Polo Shirt', range: '1 - 20,000 Pcs', excess: '4.0%', shortShip: '2.5%' },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [buyer, setBuyer] = useState('AURORA TEXTILES');
  const [itemType, setItemType] = useState('Basic T-Shirt');
  const [range, setRange] = useState('50,001 - 100,000 Pcs');
  const [excess, setExcess] = useState('2.0%');
  const [shortShip, setShortShip] = useState('1.5%');

  const [buyerList, setBuyerList] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    Promise.all([
      api.get<Array<{
        buyerName: string;
        itemType: string;
        orderQtyFrom: number;
        orderQtyTo: number;
        excessCutAllowed: number;
        shortShipAllowed: number;
      }>>('/settings/cutting-limits?limit=100'),
      api.get<Array<{ id: string; name: string }>>('/merchandising/buyers?limit=100'),
    ])
      .then(([limRes, bRes]) => {
        if (bRes.data) setBuyerList(bRes.data);
        if (limRes.data && limRes.data.length > 0) {
          setLimits(
            limRes.data.map((l) => ({
              buyer: l.buyerName,
              itemType: l.itemType,
              range: `${l.orderQtyFrom.toLocaleString()} - ${l.orderQtyTo.toLocaleString()} Pcs`,
              excess: `${l.excessCutAllowed}%`,
              shortShip: `${l.shortShipAllowed}%`,
            }))
          );
        }
      })
      .catch(() => undefined);
  }, []);

  const handleAddLimit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newLimit = {
      buyer,
      itemType,
      range,
      excess,
      shortShip,
    };
    setLimits([...limits, newLimit]);
    setIsModalOpen(false);

    const matchedBuyer = buyerList.find((b) => b.name === buyer) || buyerList[0];
    if (matchedBuyer) {
      const nums = range.replace(/,/g, '').match(/\d+/g) || ['1', '50000'];
      await api
        .post('/settings/cutting-limits', {
          buyerId: matchedBuyer.id,
          buyerName: buyer,
          itemType,
          orderQtyFrom: Number(nums[0] || 1),
          orderQtyTo: Number(nums[1] || 50000),
          excessCutAllowed: parseFloat(excess) || 3,
          shortShipAllowed: parseFloat(shortShip) || 2,
          requiresMdApproval: true,
        })
        .catch(() => undefined);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Cutting Limit & Over-Cut Tolerance Set</h1>
          <p className="text-xs text-slate-500">
            Order quantity tiers, allowable excess cutting percentages, short shipment rules, and MD override locks.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center space-x-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>New Tolerance Rule</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-6 space-y-4">
        <div className="flex items-center space-x-2 p-3 rounded-lg bg-amber-50 text-amber-800 text-xs">
          <ShieldAlert className="h-4 w-4 flex-shrink-0" />
          <span>
            <strong>System Hard-Lock Rule:</strong> Any marker lay or cutting entry exceeding the defined Excess Cut % triggers a hard block requiring Managing Director authorization.
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
              <tr>
                <th className="py-2.5 px-3">Buyer Name</th>
                <th className="py-2.5 px-3">Product Category</th>
                <th className="py-2.5 px-3">Order Qty Tier</th>
                <th className="py-2.5 px-3 text-center font-bold text-blue-600">Excess Cut Allowed %</th>
                <th className="py-2.5 px-3 text-center font-bold text-slate-700">Short Shipment %</th>
                <th className="py-2.5 px-3 text-center">MD Override</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {limits.map((l, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{l.buyer}</td>
                  <td className="py-2.5 px-3">{l.itemType}</td>
                  <td className="py-2.5 px-3 font-mono">{l.range}</td>
                  <td className="py-2.5 px-3 text-center font-bold text-blue-600">{l.excess}</td>
                  <td className="py-2.5 px-3 text-center font-semibold">{l.shortShip}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="inline-flex items-center rounded bg-red-50 text-red-700 px-2 py-0.5 text-[10px] font-bold">
                      Enforced
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Configure Cutting Tolerance Tier</h3>
              <button onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddLimit} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Buyer</label>
                  <select
                    value={buyer}
                    onChange={(e) => setBuyer(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-2 font-medium"
                  >
                    <option>AURORA TEXTILES</option>
                    <option>ZENITH APPAREL CO.</option>
                    <option>VANGUARD FASHION LTD.</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Product Category</label>
                  <input
                    type="text"
                    value={itemType}
                    onChange={(e) => setItemType(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-medium"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Order Quantity Range</label>
                <input
                  type="text"
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  className="w-full h-8 rounded border border-slate-300 px-3 font-mono"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Excess Cut Allowed %</label>
                  <input
                    type="text"
                    value={excess}
                    onChange={(e) => setExcess(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-bold text-blue-600"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Short Shipment %</label>
                  <input
                    type="text"
                    value={shortShip}
                    onChange={(e) => setShortShip(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-bold"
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
                  Save Tier Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
