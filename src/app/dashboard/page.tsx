'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  Package,
  Layers,
  Scissors,
  DollarSign,
  ArrowUpRight,
  Clock,
  Activity,
} from 'lucide-react';
import { api } from '@/lib/api-client';

interface DashboardSummary {
  kpis: {
    buyersCount: number;
    stylesCount: number;
    poCount: number;
    totalOrderQty: number;
    employeesCount: number;
    pendingLeavesCount: number;
    finishingTargetsCount: number;
  };
  recentPos: Array<{
    id: string;
    poNo: string;
    orderQty: number;
    unitPrice: number;
    shipmentDate: string;
    status: string;
    buyer: { name: string; code: string };
    style: { styleNo: string; productType: string };
  }>;
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    api
      .get<DashboardSummary>('/dashboard/summary')
      .then((res) => setSummary(res.data))
      .catch(() => undefined);
  }, []);

  const buyersCount = summary?.kpis.buyersCount ?? 0;
  const stylesCount = summary?.kpis.stylesCount ?? 0;
  const poCount = summary?.kpis.poCount ?? 0;
  const pos = summary?.recentPos ?? [];

  const totalOrderQty = summary?.kpis.totalOrderQty ?? pos.reduce((acc, p) => acc + p.orderQty, 0);
  const totalFobValue = pos.reduce((acc, p) => acc + p.orderQty * p.unitPrice, 0);

  return (
    <div className="space-y-6">
      {/* Top Banner / Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Management Dashboard</h1>
          <p className="text-xs text-slate-500">
            Real-time monthly factory capacity, booked orders, CM earnings, and live production KPIs.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
            Active Factory: Regards Fashion Ltd.
          </span>
        </div>
      </div>

      {/* Top Metric KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Order Volume
            </span>
            <div className="rounded-lg bg-blue-50 dark:bg-blue-950 p-2 text-blue-600">
              <Package className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              {totalOrderQty.toLocaleString()} <span className="text-sm font-normal text-slate-500">Pcs</span>
            </h3>
            <p className="mt-1 flex items-center text-xs text-emerald-600">
              <TrendingUp className="mr-1 h-3.5 w-3.5" />
              <span>{poCount} Confirmed Purchase Orders</span>
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total FOB Value
            </span>
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950 p-2 text-emerald-600">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              ${totalFobValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="mt-1 text-xs text-slate-500">Agreed buyer contract turnover</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Registered Styles
            </span>
            <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950 p-2 text-indigo-600">
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">{stylesCount}</h3>
            <p className="mt-1 text-xs text-slate-500">Active Tech Packs & Fabric BOMs</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active Buyers
            </span>
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950 p-2 text-amber-600">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">{buyersCount}</h3>
            <p className="mt-1 text-xs text-slate-500">AURORA TEXTILES, ZENITH APPAREL, VANGUARD FASHION, SUMMIT WEAR</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Purchase Orders Grid */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Active Production Orders</h2>
              <p className="text-xs text-slate-500">Latest Purchase Orders running on sewing lines</p>
            </div>
            <Link
              href="/merchandising/purchase-orders"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center"
            >
              View All <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 font-semibold text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="py-3 px-4">PO Number</th>
                  <th className="py-3 px-4">Buyer</th>
                  <th className="py-3 px-4">Style No</th>
                  <th className="py-3 px-4 text-right">Order Qty</th>
                  <th className="py-3 px-4 text-right">FOB Price</th>
                  <th className="py-3 px-4 text-center">Ship Date</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {pos.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-4 font-bold text-blue-600 dark:text-blue-400">{po.poNo}</td>
                    <td className="py-3 px-4">{po.buyer.name}</td>
                    <td className="py-3 px-4 font-mono">{po.style.styleNo}</td>
                    <td className="py-3 px-4 text-right font-semibold">{po.orderQty.toLocaleString()} Pcs</td>
                    <td className="py-3 px-4 text-right">${po.unitPrice.toFixed(2)}</td>
                    <td className="py-3 px-4 text-center">
                      {new Date(po.shipmentDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-0.5 text-[10px] font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                        {po.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Operational Shortcut Hub */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Core Operational Hubs</h2>
          <p className="text-xs text-slate-500">Direct shortcuts to daily factory floor management</p>

          <div className="space-y-2.5">
            <Link
              href="/production/hourly-board"
              className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 p-3 hover:border-blue-500 hover:bg-blue-50/30 transition-all group"
            >
              <div className="flex items-center space-x-3">
                <div className="rounded-md bg-blue-100 dark:bg-blue-900/50 p-2 text-blue-600 group-hover:scale-105 transition-transform">
                  <Scissors className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Hourly Realtime TV Board</h4>
                  <p className="text-[10px] text-slate-400">10 Hourly slots with live efficiency alerts</p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600" />
            </Link>

            <Link
              href="/merchandising/costing"
              className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 p-3 hover:border-emerald-500 hover:bg-emerald-50/30 transition-all group"
            >
              <div className="flex items-center space-x-3">
                <div className="rounded-md bg-emerald-100 dark:bg-emerald-900/50 p-2 text-emerald-600 group-hover:scale-105 transition-transform">
                  <DollarSign className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">18-Column Pre-Costing Engine</h4>
                  <p className="text-[10px] text-slate-400">Fabric, Trims, CM & Margin calculations</p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600" />
            </Link>

            <Link
              href="/production/factory-status"
              className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 p-3 hover:border-indigo-500 hover:bg-indigo-50/30 transition-all group"
            >
              <div className="flex items-center space-x-3">
                <div className="rounded-md bg-indigo-100 dark:bg-indigo-900/50 p-2 text-indigo-600 group-hover:scale-105 transition-transform">
                  <Activity className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Factory Production Pipeline</h4>
                  <p className="text-[10px] text-slate-400">7-Stage Plant Reconciliation Matrix</p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
