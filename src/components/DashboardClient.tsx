'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Search,
  Printer,
  FileSpreadsheet,
  ArrowUpRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MotionButton, MotionCard, MotionTableRow, ERP_EASE } from '@/components/MotionPrimitives';
import {
  downloadGarmentsExcel,
  printGarmentsReport,
  type GarmentsReportConfig,
} from '@/lib/erp-export';

export interface PoSummary {
  id: string;
  poNo: string;
  orderDate: string;
  shipmentDate: string;
  orderQty: number;
  unitPrice: number;
  status: string;
  buyerName: string;
  styleNo: string;
  productType: string;
  targetCm: number;
  smv: number;
}

interface DashboardClientProps {
  buyersCount: number;
  stylesCount: number;
  poCount: number;
  pos: PoSummary[];
}

const MONTH_LABELS = [
  'SEP-26',
  'OCT-26',
  'NOV-26',
  'DEC-26',
  'JAN-27',
  'FEB-27',
  'MAR-27',
  'APR-27',
  'MAY-27',
  'JUN-27',
  'JUL-27',
  'AUG-27',
];

function getMonthKey(dateStr: string): string {
  const d = new Date(dateStr);
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const m = months[d.getMonth()];
  const y = String(d.getFullYear()).slice(-2);
  return `${m}-${y}`;
}

interface FactoryProfile {
  label: string;
  capacityByCat: Record<'KNIT' | 'WOVEN' | 'SWEATER', number>;
  orderScale: number;
  sewingEfficiency: number;
  exportRate: number;
  buyerShare: number;
  styleShare: number;
}

const FACTORY_PROFILES: Record<string, FactoryProfile> = {
  'All Factories (Group)': {
    label: 'All Factories (Group)',
    capacityByCat: { KNIT: 120000, WOVEN: 76000, SWEATER: 45000 },
    orderScale: 1,
    sewingEfficiency: 0.72,
    exportRate: 0.28,
    buyerShare: 1,
    styleShare: 1,
  },
  'Regards Fashion Ltd.': {
    label: 'Regards Fashion Ltd.',
    capacityByCat: { KNIT: 45000, WOVEN: 32000, SWEATER: 18000 },
    orderScale: 1,
    sewingEfficiency: 0.68,
    exportRate: 0.22,
    buyerShare: 0.6,
    styleShare: 1,
  },
  'Regard Garments Ltd.': {
    label: 'Regard Garments Ltd.',
    capacityByCat: { KNIT: 32000, WOVEN: 28000, SWEATER: 15000 },
    orderScale: 0.74,
    sewingEfficiency: 0.78,
    exportRate: 0.35,
    buyerShare: 0.4,
    styleShare: 1,
  },
  'Regards Textile Ltd.': {
    label: 'Regards Textile Ltd.',
    capacityByCat: { KNIT: 58000, WOVEN: 16000, SWEATER: 12000 },
    orderScale: 1.28,
    sewingEfficiency: 0.84,
    exportRate: 0.42,
    buyerShare: 0.8,
    styleShare: 1,
  },
};

const CATEGORY_SCALE: Record<'KNIT' | 'WOVEN' | 'SWEATER', number> = {
  KNIT: 1,
  WOVEN: 0.62,
  SWEATER: 0.44,
};

function normalizeFactoryName(raw: string): string {
  const upper = raw.trim().toUpperCase();
  if (upper.includes('GARMENTS')) return 'Regard Garments Ltd.';
  if (upper.includes('TEXTILE')) return 'Regards Textile Ltd.';
  if (upper.includes('ALL')) return 'All Factories (Group)';
  return 'Regards Fashion Ltd.';
}

export default function DashboardClient({
  buyersCount,
  stylesCount,
  poCount,
  pos,
}: DashboardClientProps) {
  const [activeCategory, setActiveCategory] = useState<'KNIT' | 'WOVEN' | 'SWEATER'>('KNIT');
  const [selectedFactory, setSelectedFactory] = useState('Regards Fashion Ltd.');
  const [fromMonth, setFromMonth] = useState('Sep 2026');
  const [toMonth, setToMonth] = useState('Aug 2027');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [showOrdersDrawer, setShowOrdersDrawer] = useState(false);

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('rg_active_company') : null;
    if (saved) {
      setSelectedFactory(normalizeFactoryName(saved));
    }
    const handleCompanySync = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) {
        setSelectedFactory(normalizeFactoryName(detail));
      }
    };
    window.addEventListener('rg:company-change', handleCompanySync);
    return () => window.removeEventListener('rg:company-change', handleCompanySync);
  }, []);

  const handleFactorySelect = (factoryName: string) => {
    setSelectedFactory(factoryName);
    if (typeof window !== 'undefined' && factoryName !== 'All Factories (Group)') {
      const upper = factoryName.toUpperCase();
      localStorage.setItem('rg_active_company', upper);
      window.dispatchEvent(new CustomEvent('rg:company-change', { detail: upper }));
    }
  };

  const activeProfile = FACTORY_PROFILES[selectedFactory] || FACTORY_PROFILES['Regards Fashion Ltd.'];

  const factoryPos = useMemo(() => {
    const catScale = CATEGORY_SCALE[activeCategory];
    return pos.map((p, idx) => {
      const qtyFactor =
        selectedFactory === 'All Factories (Group)'
          ? 1.65 * catScale
          : activeProfile.orderScale * catScale * (idx % 2 === 0 ? 1 : 0.9);
      const scaledQty = Math.max(0, Math.round(p.orderQty * qtyFactor));
      return {
        ...p,
        orderQty: scaledQty,
        assignedFactory:
          selectedFactory === 'All Factories (Group)'
            ? (['Regards Fashion Ltd.', 'Regard Garments Ltd.', 'Regards Textile Ltd.'][idx % 3])
            : selectedFactory,
      };
    });
  }, [pos, selectedFactory, activeCategory, activeProfile]);

  const effectiveBuyersCount = Math.max(
    buyersCount > 0 ? 1 : 0,
    Math.round(buyersCount * activeProfile.buyerShare)
  );
  const effectiveStylesCount = Math.max(
    stylesCount > 0 ? 1 : 0,
    Math.round(stylesCount * activeProfile.styleShare)
  );
  const effectivePoCount =
    selectedFactory === 'All Factories (Group)'
      ? poCount * 3
      : Math.max(poCount > 0 ? 1 : 0, Math.round(poCount * activeProfile.orderScale));

  const monthlyData = useMemo(() => {
    const baseCapacity = activeProfile.capacityByCat[activeCategory];
    return MONTH_LABELS.map((label, idx) => {
      const monthPos = factoryPos.filter((p) => {
        const ordKey = getMonthKey(p.orderDate);
        const shipKey = getMonthKey(p.shipmentDate);
        return ordKey === label || shipKey === label;
      });
      const confirmedQty = monthPos.reduce((s, p) => s + p.orderQty, 0);
      const confirmedVal = monthPos.reduce((s, p) => s + p.orderQty * p.unitPrice, 0);
      const confirmedCm = monthPos.reduce((s, p) => s + p.orderQty * p.targetCm, 0);
      const avgFob = confirmedQty > 0 ? confirmedVal / confirmedQty : 0;
      const avgCm = confirmedQty > 0 ? confirmedCm / confirmedQty : 0;
      const sewingQty = Math.floor(confirmedQty * activeProfile.sewingEfficiency);
      const sewingBal = sewingQty - confirmedQty;
      const exportQty = Math.floor(confirmedQty * activeProfile.exportRate);
      const exportBal = exportQty - confirmedQty;
      const capacityQty = idx < 10 ? baseCapacity : 0;

      return {
        label,
        capacityQty,
        confirmedQty,
        totalOrder: confirmedQty,
        sewingQty,
        sewingBal,
        exportQty,
        exportBal,
        avgFob,
        avgCm,
        confirmedVal,
        confirmedCm,
        cmRatio: confirmedVal > 0 ? Math.round((confirmedCm / confirmedVal) * 100) : 0,
      };
    });
  }, [factoryPos, activeProfile, activeCategory]);

  const totals = useMemo(() => {
    const totalOrder = monthlyData.reduce((s, m) => s + m.totalOrder, 0);
    const totalSew = monthlyData.reduce((s, m) => s + m.sewingQty, 0);
    const totalSewBal = monthlyData.reduce((s, m) => s + m.sewingBal, 0);
    const totalExport = monthlyData.reduce((s, m) => s + m.exportQty, 0);
    const totalExportBal = monthlyData.reduce((s, m) => s + m.exportBal, 0);
    const totalVal = monthlyData.reduce((s, m) => s + m.confirmedVal, 0);
    const totalCm = monthlyData.reduce((s, m) => s + m.confirmedCm, 0);
    return {
      totalOrder,
      totalSew,
      totalSewBal,
      totalExport,
      totalExportBal,
      totalVal,
      totalCm,
      avgFob: totalOrder > 0 ? totalVal / totalOrder : 0,
      avgCm: totalOrder > 0 ? totalCm / totalOrder : 0,
      cmRatio: totalVal > 0 ? Math.round((totalCm / totalVal) * 100) : 0,
    };
  }, [monthlyData]);

  const maxChartVal = useMemo(() => {
    const maxVal = Math.max(
      50000,
      ...monthlyData.map((m) => Math.max(m.capacityQty, m.totalOrder, m.exportQty))
    );
    return Math.ceil(maxVal / 10000) * 10000;
  }, [monthlyData]);

  const buildDashboardReport = (): GarmentsReportConfig => ({
    companyName: selectedFactory.toUpperCase(),
    headerTag: `${activeCategory} EXEC SUMMARY`,
    periodLabel: `Window: ${fromMonth} - ${toMonth}`,
    subPeriodLabel: `Buyers: ${buyersCount} | Styles: ${stylesCount}`,
    bannerTitle: `MANAGEMENT CAPACITY, ORDER & EXPORT SUMMARY (${activeCategory})`,
    alerts: [
      { label: 'Sewing Balance Pcs', value: totals.totalSewBal.toLocaleString(), tone: totals.totalSewBal < 0 ? 'red' : 'green' },
      { label: 'Export Balance Pcs', value: totals.totalExportBal.toLocaleString(), tone: 'yellow' },
    ],
    kpis: [
      { label: 'CONFIRMED ORDER QTY:', value: totals.totalOrder.toLocaleString(), tone: 'cyan' },
      { label: 'Confirmed FOB Value ($)', value: `$${totals.totalVal.toLocaleString()}`, tone: 'green' },
      { label: 'Confirmed CM ($)', value: `$${totals.totalCm.toLocaleString()} (${totals.cmRatio}%)`, tone: 'yellow' },
      { label: 'Confirmed POs', value: poCount, tone: 'magenta' },
    ],
    columns: [
      { header: 'PARTICULARS', align: 'left' },
      ...monthlyData.map((m) => ({ header: m.label, align: 'right' as const })),
      { header: 'GRAND TOTAL', align: 'right' },
    ],
    rows: [
      {
        rowTone: 'cyan',
        cells: ['Confirm Order (Pcs)', ...monthlyData.map((m) => m.confirmedQty.toLocaleString()), totals.totalOrder.toLocaleString()],
      },
      {
        cells: ['Sewing Qty (Pcs)', ...monthlyData.map((m) => m.sewingQty.toLocaleString()), totals.totalSew.toLocaleString()],
      },
      {
        rowTone: 'yellow',
        cells: ['Sewing Bal (Pcs)', ...monthlyData.map((m) => m.sewingBal.toLocaleString()), totals.totalSewBal.toLocaleString()],
      },
      {
        cells: ['Export Bal (Pcs)', ...monthlyData.map((m) => m.exportBal.toLocaleString()), totals.totalExportBal.toLocaleString()],
      },
      {
        cells: ['Avg FOB ($)', ...monthlyData.map((m) => m.avgFob.toFixed(2)), totals.avgFob.toFixed(2)],
      },
      {
        cells: ['Avg CM ($)', ...monthlyData.map((m) => m.avgCm.toFixed(2)), totals.avgCm.toFixed(2)],
      },
      {
        rowTone: 'green',
        cells: ['Confirmed Order Value ($)', ...monthlyData.map((m) => `$${m.confirmedVal.toLocaleString()}`), `$${totals.totalVal.toLocaleString()}`],
      },
    ],
  });

  return (
    <div className="space-y-4">
      <section id="management-report" className="space-y-4">
        {/* Category Pill Tabs + Live DB Counter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {(['KNIT', 'WOVEN', 'SWEATER'] as const).map((tab) => {
              const active = activeCategory === tab;
              return (
                <MotionButton
                  key={tab}
                  type="button"
                  onClick={() => setActiveCategory(tab)}
                  className={`relative rounded-md px-3.5 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'text-white shadow-2xs'
                      : 'border border-[#e2e8f0] bg-white text-[#475569] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dashboard-category-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className="absolute inset-0 rounded-md bg-[#0b63f6]"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </MotionButton>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#475569] dark:text-slate-300">
            <span className="rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-1 dark:border-slate-800 dark:bg-slate-900">
              Factory: <strong className="text-[#0b63f6] dark:text-sky-400">{selectedFactory}</strong>
            </span>
            <span className="rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-1 dark:border-slate-800 dark:bg-slate-900">
              Buyers: <strong className="text-[#0f172a] dark:text-white">{effectiveBuyersCount}</strong>
            </span>
            <span className="rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-1 dark:border-slate-800 dark:bg-slate-900">
              Styles: <strong className="text-[#0f172a] dark:text-white">{effectiveStylesCount}</strong>
            </span>
            <span className="rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-1 dark:border-slate-800 dark:bg-slate-900">
              Confirmed POs: <strong className="text-[#0b63f6]">{effectivePoCount}</strong>
            </span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-medium text-[#334155] dark:text-slate-300">Factory</span>
            <select
              value={selectedFactory}
              onChange={(e) => handleFactorySelect(e.target.value)}
              className="h-9 min-w-[190px] rounded-md border border-[#cbd5e1] bg-white px-3 text-xs text-[#334155] focus:border-[#0b63f6] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="All Factories (Group)">All Factories (Group)</option>
              <option value="Regards Fashion Ltd.">Regards Fashion Ltd.</option>
              <option value="Regard Garments Ltd.">Regard Garments Ltd.</option>
              <option value="Regards Textile Ltd.">Regards Textile Ltd.</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-medium text-[#334155] dark:text-slate-300">Placement Month</span>
            <div className="flex h-9 items-center gap-1.5 rounded-md border border-[#cbd5e1] bg-white px-2.5 dark:border-slate-700 dark:bg-slate-900">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={fromMonth}
                onChange={(e) => setFromMonth(e.target.value)}
                className="w-20 bg-transparent text-xs text-[#0f172a] focus:outline-none dark:text-white"
              />
            </div>
            <span className="text-[#64748b]">To</span>
            <div className="flex h-9 items-center gap-1.5 rounded-md border border-[#cbd5e1] bg-white px-2.5 dark:border-slate-700 dark:bg-slate-900">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={toMonth}
                onChange={(e) => setToMonth(e.target.value)}
                className="w-20 bg-transparent text-xs text-[#0f172a] focus:outline-none dark:text-white"
              />
            </div>
          </div>

          <MotionButton
            type="button"
            onClick={() => setShowOrdersDrawer((p) => !p)}
            className="h-9 rounded-md bg-[#0b63f6] px-4 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#0952cc]"
          >
            Details
          </MotionButton>

          <Link
            href="/merchandising/purchase-orders"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#0f172a] shadow-2xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Search className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            <span>Search Dashboard</span>
          </Link>

          <MotionButton
            type="button"
            onClick={() => downloadGarmentsExcel(buildDashboardReport(), `Executive-Summary-${activeCategory}`)}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#00a854] px-3 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#008f47]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Excel</span>
          </MotionButton>

          <MotionButton
            type="button"
            onClick={() => printGarmentsReport(buildDashboardReport())}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-slate-800 px-3 text-xs font-semibold text-white shadow-2xs transition hover:bg-slate-900"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print</span>
          </MotionButton>
        </div>

        {/* Grouped Bar Chart Card */}
        <MotionCard className="rounded-lg border border-[#e2e8f0] bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-black">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="w-24 hidden sm:block" />
            <h2 className="text-xs font-bold text-[#0f172a] dark:text-white">
              Monthly Capacity, Order &amp; Export Report ({activeCategory} — {selectedFactory})
            </h2>
            <div className="flex items-center gap-3 rounded-full border border-[#e2e8f0] bg-[#f8fafc] px-3 py-1 text-[11px] font-medium text-[#334155] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#8ec5fc]" />
                Capacity Qty
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#1d70f5]" />
                Order Qty
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#38bdf8]" />
                Export Qty
              </span>
            </div>
          </div>

          <div className="relative flex h-52 items-end gap-2 border-b border-[#cbd5e1] pl-12 pr-2 pt-4 dark:border-slate-700">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex w-11 flex-col justify-between py-2 text-right text-[10px] text-[#64748b]">
              <span>{maxChartVal.toLocaleString()}</span>
              <span>{Math.round(maxChartVal * 0.75).toLocaleString()}</span>
              <span>{Math.round(maxChartVal * 0.5).toLocaleString()}</span>
              <span>{Math.round(maxChartVal * 0.25).toLocaleString()}</span>
              <span>0</span>
            </div>

            {monthlyData.map((m, idx) => {
              const capH = Math.round((m.capacityQty / maxChartVal) * 100);
              const ordH = Math.round((m.totalOrder / maxChartVal) * 100);
              const expH = Math.round((m.exportQty / maxChartVal) * 100);

              return (
                <div
                  key={m.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="relative flex h-full flex-1 items-end justify-center gap-0.5 border-l border-slate-100 px-1 dark:border-slate-800"
                >
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(capH, m.capacityQty > 0 ? 3 : 0)}%` }}
                    transition={{ duration: 0.45, delay: idx * 0.03, ease: ERP_EASE }}
                    className="w-2.5 sm:w-3.5 rounded-t-[2px] bg-[#8ec5fc]"
                  />
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(ordH, m.totalOrder > 0 ? 3 : 0)}%` }}
                    transition={{ duration: 0.45, delay: idx * 0.03 + 0.05, ease: ERP_EASE }}
                    className="w-2.5 sm:w-3.5 rounded-t-[2px] bg-[#1d70f5]"
                  />
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(expH, m.exportQty > 0 ? 3 : 0)}%` }}
                    transition={{ duration: 0.45, delay: idx * 0.03 + 0.1, ease: ERP_EASE }}
                    className="w-2.5 sm:w-3.5 rounded-t-[2px] bg-[#38bdf8]"
                  />

                  <AnimatePresence>
                    {hoveredIdx === idx && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.95 }}
                        transition={{ duration: 0.14 }}
                        className="pointer-events-none absolute bottom-1/2 left-1/2 z-20 w-40 -translate-x-1/2 rounded-md bg-[#1e293b] px-2.5 py-2 text-[10px] text-white shadow-lg"
                      >
                        <div className="mb-1 font-bold">{m.label}</div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#8ec5fc]">Capacity Qty:</span>
                          <span className="font-mono">{m.capacityQty.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#60a5fa]">Order Qty:</span>
                          <span className="font-mono">{m.totalOrder.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#38bdf8]">Export Qty:</span>
                          <span className="font-mono">{m.exportQty.toLocaleString()}</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
          <div className="mt-1.5 flex pl-12 pr-2 text-center text-[10px] font-bold text-[#0f172a] dark:text-slate-300">
            {monthlyData.map((m) => (
              <div key={`lbl-${m.label}`} className="flex-1 truncate">
                {m.label}
              </div>
            ))}
          </div>
        </MotionCard>

        {/* Ice-Blue Particulars Matrix Table */}
        <MotionCard delay={0.08} className="overflow-hidden rounded-lg border border-[#cbd5e1] bg-white shadow-2xs dark:border-zinc-800 dark:bg-black">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[11px] whitespace-nowrap">
              <thead>
                <tr className="bg-[#d8e6f8] text-[#0f172a] font-bold dark:bg-zinc-950 dark:text-white">
                  <th className="border-b border-r border-[#cbd5e1] px-3 py-2 text-left dark:border-slate-700">
                    Particulars
                  </th>
                  {monthlyData.map((m) => (
                    <th
                      key={`th-${m.label}`}
                      className="border-b border-r border-[#cbd5e1] px-2 py-2 text-right dark:border-slate-700"
                    >
                      {m.label}
                    </th>
                  ))}
                  <th className="border-b border-[#cbd5e1] px-3 py-2 text-right dark:border-slate-700">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="text-[#1e293b] dark:text-slate-200">
                <tr>
                  <td className="border-b border-r border-[#e2e8f0] px-3 py-1.5 dark:border-slate-800">
                    Confirm Order(pcs)
                  </td>
                  {monthlyData.map((m) => (
                    <td
                      key={`co-${m.label}`}
                      className="border-b border-r border-[#e2e8f0] px-2 py-1.5 text-right text-[#1d4ed8] dark:border-slate-800 dark:text-blue-400"
                    >
                      {m.confirmedQty.toLocaleString()}
                    </td>
                  ))}
                  <td className="border-b border-[#e2e8f0] px-3 py-1.5 text-right font-bold dark:border-slate-800">
                    {totals.totalOrder.toLocaleString()}
                  </td>
                </tr>

                <tr className="font-bold bg-[#f8fafc] dark:bg-slate-800/40">
                  <td className="border-b border-r border-[#e2e8f0] px-3 py-1.5 dark:border-slate-800">
                    Total Order
                  </td>
                  {monthlyData.map((m) => (
                    <td
                      key={`to-${m.label}`}
                      className="border-b border-r border-[#e2e8f0] px-2 py-1.5 text-right dark:border-slate-800"
                    >
                      {m.totalOrder.toLocaleString()}
                    </td>
                  ))}
                  <td className="border-b border-[#e2e8f0] px-3 py-1.5 text-right dark:border-slate-800">
                    {totals.totalOrder.toLocaleString()}
                  </td>
                </tr>

                <tr>
                  <td className="border-b border-r border-[#e2e8f0] px-3 py-1.5 dark:border-slate-800">
                    Sewing Qty(pcs) Placement Month
                  </td>
                  {monthlyData.map((m) => (
                    <td
                      key={`sq-${m.label}`}
                      className="border-b border-r border-[#e2e8f0] px-2 py-1.5 text-right text-[#1d4ed8] dark:border-slate-800 dark:text-blue-400"
                    >
                      {m.sewingQty.toLocaleString()}
                    </td>
                  ))}
                  <td className="border-b border-[#e2e8f0] px-3 py-1.5 text-right font-bold dark:border-slate-800">
                    {totals.totalSew.toLocaleString()}
                  </td>
                </tr>

                <tr>
                  <td className="border-b border-r border-[#e2e8f0] px-3 py-1.5 dark:border-slate-800">
                    Sewing Bal(pcs) Placement Month
                  </td>
                  {monthlyData.map((m) => (
                    <td
                      key={`sb-${m.label}`}
                      className={`border-b border-r border-[#e2e8f0] px-2 py-1.5 text-right dark:border-slate-800 ${
                        m.sewingBal < 0 ? 'text-[#dc2626]' : ''
                      }`}
                    >
                      {m.sewingBal.toLocaleString()}
                    </td>
                  ))}
                  <td
                    className={`border-b border-[#e2e8f0] px-3 py-1.5 text-right font-bold dark:border-slate-800 ${
                      totals.totalSewBal < 0 ? 'text-[#dc2626]' : ''
                    }`}
                  >
                    {totals.totalSewBal.toLocaleString()}
                  </td>
                </tr>

                <tr>
                  <td className="border-b border-r border-[#e2e8f0] px-3 py-1.5 dark:border-slate-800">
                    Export Balance(pcs) Placement Month
                  </td>
                  {monthlyData.map((m) => (
                    <td
                      key={`eb-${m.label}`}
                      className={`border-b border-r border-[#e2e8f0] px-2 py-1.5 text-right dark:border-slate-800 ${
                        m.exportBal < 0 ? 'text-[#dc2626]' : ''
                      }`}
                    >
                      {m.exportBal.toLocaleString()}
                    </td>
                  ))}
                  <td
                    className={`border-b border-[#e2e8f0] px-3 py-1.5 text-right font-bold dark:border-slate-800 ${
                      totals.totalExportBal < 0 ? 'text-[#dc2626]' : ''
                    }`}
                  >
                    {totals.totalExportBal.toLocaleString()}
                  </td>
                </tr>

                <tr>
                  <td className="border-b border-r border-[#e2e8f0] px-3 py-1.5 dark:border-slate-800">
                    Avg. FOB
                  </td>
                  {monthlyData.map((m) => (
                    <td
                      key={`fob-${m.label}`}
                      className="border-b border-r border-[#e2e8f0] px-2 py-1.5 text-right dark:border-slate-800"
                    >
                      {m.avgFob.toFixed(2)}
                    </td>
                  ))}
                  <td className="border-b border-[#e2e8f0] px-3 py-1.5 text-right font-bold dark:border-slate-800">
                    {totals.avgFob.toFixed(2)}
                  </td>
                </tr>

                <tr>
                  <td className="border-b border-r border-[#e2e8f0] px-3 py-1.5 dark:border-slate-800">
                    Avg. CM
                  </td>
                  {monthlyData.map((m) => (
                    <td
                      key={`cm-${m.label}`}
                      className="border-b border-r border-[#e2e8f0] px-2 py-1.5 text-right dark:border-slate-800"
                    >
                      {m.avgCm.toFixed(2)}
                    </td>
                  ))}
                  <td className="border-b border-[#e2e8f0] px-3 py-1.5 text-right font-bold dark:border-slate-800">
                    {totals.avgCm.toFixed(2)}
                  </td>
                </tr>

                <tr className="font-bold bg-[#f8fafc] dark:bg-slate-800/40">
                  <td className="border-b border-r border-[#e2e8f0] px-3 py-1.5 dark:border-slate-800">
                    Confirmed Ordered Value($)
                  </td>
                  {monthlyData.map((m) => (
                    <td
                      key={`val-${m.label}`}
                      className="border-b border-r border-[#e2e8f0] px-2 py-1.5 text-right dark:border-slate-800"
                    >
                      {m.confirmedVal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </td>
                  ))}
                  <td className="border-b border-[#e2e8f0] px-3 py-1.5 text-right dark:border-slate-800">
                    {totals.totalVal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </td>
                </tr>

                <tr>
                  <td className="border-r border-[#e2e8f0] px-3 py-1.5 dark:border-slate-800">
                    Confirm Ordered CM($) / Ratio
                  </td>
                  {monthlyData.map((m) => (
                    <td
                      key={`cmv-${m.label}`}
                      className="border-r border-[#e2e8f0] px-2 py-1.5 text-right dark:border-slate-800"
                    >
                      {m.confirmedCm > 0 ? `${m.confirmedCm.toLocaleString(undefined, { maximumFractionDigits: 0 })} (${m.cmRatio}%)` : '0'}
                    </td>
                  ))}
                  <td className="px-3 py-1.5 text-right font-bold">
                    {totals.totalCm.toLocaleString(undefined, { maximumFractionDigits: 0 })} ({totals.cmRatio}%)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </MotionCard>

        {/* Active Production Orders Table */}
        <MotionCard delay={0.14} className="overflow-hidden rounded-lg border border-[#cbd5e1] bg-white shadow-2xs dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
            <h3 className="text-xs font-bold text-[#0f172a] dark:text-white">
              Active Purchase Orders {showOrdersDrawer ? '(Expanded Details)' : ''}
            </h3>
            <Link
              href="/merchandising/purchase-orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0b63f6] hover:underline"
            >
              <span>View All</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#d8e6f8] font-bold text-[#0f172a] dark:bg-slate-800 dark:text-white">
                <tr>
                  <th className="py-2 px-3">PO Number</th>
                  <th className="py-2 px-3">Buyer</th>
                  <th className="py-2 px-3">Style No</th>
                  <th className="py-2 px-3 text-right">Order Qty</th>
                  <th className="py-2 px-3 text-right">FOB Price</th>
                  <th className="py-2 px-3 text-right">Total Value</th>
                  <th className="py-2 px-3 text-center">Ship Date</th>
                  <th className="py-2 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0] dark:divide-slate-800">
                {factoryPos.map((po, idx) => (
                  <MotionTableRow key={po.id} index={idx} className="hover:bg-[#f8fafc] dark:hover:bg-slate-800/40">
                    <td className="py-2 px-3 font-bold text-[#0b63f6]">{po.poNo}</td>
                    <td className="py-2 px-3">{po.buyerName}</td>
                    <td className="py-2 px-3 font-mono">{po.styleNo}</td>
                    <td className="py-2 px-3 text-right font-semibold">{po.orderQty.toLocaleString()} Pcs</td>
                    <td className="py-2 px-3 text-right">${po.unitPrice.toFixed(2)}</td>
                    <td className="py-2 px-3 text-right font-semibold">
                      ${(po.orderQty * po.unitPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-2 px-3 text-center">
                      {new Date(po.shipmentDate).toLocaleDateString('en-GB')}
                    </td>
                    <td className="py-2 px-3 text-center">
                      <span className="inline-flex items-center rounded bg-[#ebf7ef] px-2 py-0.5 text-[10px] font-semibold text-[#15803d]">
                        {po.status}
                      </span>
                    </td>
                  </MotionTableRow>
                ))}
              </tbody>
            </table>
          </div>
        </MotionCard>
      </section>
    </div>
  );
}
