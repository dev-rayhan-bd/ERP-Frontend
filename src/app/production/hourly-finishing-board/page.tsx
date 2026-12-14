'use client';

import React, { useState, useEffect } from 'react';
import {
  Tv,
  Printer,
  RotateCcw,
  FileSpreadsheet,
  Clock,
  Shirt,
  Scissors,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { api } from '@/lib/api-client';
import {
  downloadGarmentsExcel,
  printGarmentsReport,
} from '@/lib/erp-export';

export default function HourlyFinishingTvBoardPage() {
  const [factory, setFactory] = useState('Regards Fashion Ltd.');
  const [selectedDate, setSelectedDate] = useState('2026-11-27');
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const [linesData, setLinesData] = useState([
    {
      line: 'Finishing Line-01',
      buyer: 'AURORA TEXTILES',
      style: 'PU0481UOAY17',
      poNo: 'PO-2026-00412',
      itemType: 'Basic T-Shirt',
      smv: 3.2,
      qualityCount: 2,
      ironCount: 4,
      suckerCount: 2,
      polyCount: 4,
      packingCount: 4,
      targetHour: 200,
      totalTarget: 1600,
      hours: [195, 205, 198, 202, 190, 204, 210, 196],
      actualPacked: 1600,
      rejections: 12,
      performancePct: 100.0,
      efficiencyPct: 86.4,
    },
    {
      line: 'Finishing Line-02',
      buyer: 'NORDIC APPAREL GROUP',
      style: 'NK-8841-B',
      poNo: 'PO-2026-00488',
      itemType: 'Polo Shirt',
      smv: 2.8,
      qualityCount: 2,
      ironCount: 4,
      suckerCount: 2,
      polyCount: 4,
      packingCount: 4,
      targetHour: 175,
      totalTarget: 1400,
      hours: [168, 172, 180, 174, 165, 170, 178, 173],
      actualPacked: 1380,
      rejections: 8,
      performancePct: 98.6,
      efficiencyPct: 88.2,
    },
  ]);

  useEffect(() => {
    api
      .get<Array<{
        lineName: string;
        totalTarget: number;
        hourlyTarget: number;
        hourlyOutputs?: Array<{ packQty: number }>;
      }>>('/production/finishing-targets?limit=20')
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setLinesData(
            res.data.map((t) => {
              const hours = (t.hourlyOutputs || []).map((h) => h.packQty);
              const actualPacked = hours.reduce((a, b) => a + b, 0);
              const perf = t.totalTarget > 0 ? Number(((actualPacked / t.totalTarget) * 100).toFixed(1)) : 0;
              return {
                line: t.lineName,
                buyer: 'REGARDS BUYER',
                style: 'ACTIVE-STYLE',
                poNo: 'PO-ACTIVE',
                itemType: 'Garments',
                smv: 3.0,
                qualityCount: 2,
                ironCount: 4,
                suckerCount: 2,
                polyCount: 4,
                packingCount: 4,
                targetHour: t.hourlyTarget,
                totalTarget: t.totalTarget,
                hours: hours.length > 0 ? hours : [0, 0, 0, 0, 0, 0, 0, 0],
                actualPacked,
                rejections: 0,
                performancePct: perf,
                efficiencyPct: perf,
              };
            })
          );
        }
      })
      .catch(() => {});
  }, []);

  const totalHourlyPacked = [363, 377, 378, 376, 355, 374, 388, 369];
  const totalTargetSum = linesData.reduce((acc, l) => acc + l.totalTarget, 0);
  const totalPackedSum = linesData.reduce((acc, l) => acc + l.actualPacked, 0);
  const overallPerf = ((totalPackedSum / totalTargetSum) * 100).toFixed(1);

  const buildFinishingReport = () => ({
    companyName: factory.toUpperCase(),
    headerTag: 'FINISHING FLOOR',
    periodLabel: `Date: ${selectedDate}`,
    subPeriodLabel: `Lines Running: ${linesData.length}`,
    bannerTitle: 'HOURLY FINISHING & CARTON PACKING SUMMARY',
    alerts: [
      { label: 'Floor Performance %', value: `${overallPerf}%`, tone: 'green' as const },
      { label: 'Total Rejections', value: linesData.reduce((s, l) => s + l.rejections, 0), tone: 'yellow' as const },
    ],
    kpis: [
      { label: 'CUMULATIVE TARGET (PCS):', value: totalTargetSum.toLocaleString(), tone: 'cyan' as const },
      { label: 'Packed QC Pass (Pcs)', value: totalPackedSum.toLocaleString(), tone: 'green' as const },
      { label: 'Total Lines', value: linesData.length, tone: 'magenta' as const },
      { label: 'Performance', value: `${overallPerf}%`, tone: 'yellow' as const },
    ],
    columns: [
      { header: 'LINE', align: 'left' as const },
      { header: 'BUYER', align: 'left' as const },
      { header: 'STYLE / PO', align: 'left' as const },
      { header: 'SMV', align: 'center' as const },
      { header: 'TGT/HR', align: 'right' as const },
      { header: 'HR-1', align: 'right' as const },
      { header: 'HR-2', align: 'right' as const },
      { header: 'HR-3', align: 'right' as const },
      { header: 'HR-4', align: 'right' as const },
      { header: 'HR-5', align: 'right' as const },
      { header: 'HR-6', align: 'right' as const },
      { header: 'HR-7', align: 'right' as const },
      { header: 'HR-8', align: 'right' as const },
      { header: 'TOTAL PACKED', align: 'right' as const },
      { header: 'PERF %', align: 'center' as const },
    ],
    rows: linesData.map((l) => ({
      rowTone: l.performancePct < 99 ? ('yellow' as const) : ('normal' as const),
      cellTones: { 13: 'cyan' as const, 14: l.performancePct >= 99 ? ('green' as const) : ('yellow' as const) },
      cells: [
        l.line,
        l.buyer,
        `${l.style} (${l.poNo})`,
        l.smv,
        l.targetHour,
        ...l.hours,
        `${l.actualPacked} / ${l.totalTarget}`,
        `${l.performancePct}%`,
      ],
    })),
  });

  return (
    <div className="space-y-6">
      {/* Top TV Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Tv className="h-5 w-5 text-purple-600 animate-pulse" />
              <span>Hourly Realtime Finishing Production Board</span>
            </h1>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              LIVE TV DISPLAY
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time floor monitor for factory floor packaging screens, iron balance, and carton dispatch.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-mono font-bold text-slate-800 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
            <Clock className="h-4 w-4 text-purple-600" />
            <span>{currentTime || '08:00:00 AM'}</span>
          </div>
          <Link
            href="/production/hourly-board"
            className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
          >
            Switch to Sewing TV
          </Link>
          <button
            onClick={() => downloadGarmentsExcel(buildFinishingReport(), 'Hourly-Finishing-Board')}
            className="flex items-center space-x-1.5 rounded-lg bg-[#00a854] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[#008f47]"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </button>
          <button
            onClick={() => printGarmentsReport(buildFinishingReport())}
            className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Printer className="h-4 w-4" />
            <span>Print Board</span>
          </button>
        </div>
      </div>

      {/* Top Floor Summary Banners */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Lines Running</span>
          <p className="mt-1 text-lg font-black text-slate-800 dark:text-slate-100">{linesData.length} Lines</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Finishing MP</span>
          <p className="mt-1 text-lg font-black text-indigo-600 dark:text-indigo-400">32 Persons</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Cumulative Target</span>
          <p className="mt-1 text-lg font-black text-slate-800 dark:text-slate-100">
            {totalTargetSum.toLocaleString()} pcs
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Packed QC Pass</span>
          <p className="mt-1 text-lg font-black text-emerald-600 dark:text-emerald-400">
            {totalPackedSum.toLocaleString()} pcs
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Floor Performance</span>
          <p className="mt-1 text-lg font-black text-purple-600 dark:text-purple-400">{overallPerf}%</p>
        </div>
      </div>

      {/* Main Hourly Realtime TV Board Grid */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-center text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <th className="py-2.5 px-3 text-left">Line / Order Detail</th>
              <th className="py-2.5 px-2">SMV</th>
              <th className="py-2.5 px-2">MP (Q/I/S/P/Pk)</th>
              <th className="py-2.5 px-2">Tgt/Hr</th>
              <th className="py-2.5 px-2 font-mono">Hr-1</th>
              <th className="py-2.5 px-2 font-mono">Hr-2</th>
              <th className="py-2.5 px-2 font-mono">Hr-3</th>
              <th className="py-2.5 px-2 font-mono">Hr-4</th>
              <th className="py-2.5 px-2 font-mono">Hr-5</th>
              <th className="py-2.5 px-2 font-mono">Hr-6</th>
              <th className="py-2.5 px-2 font-mono">Hr-7</th>
              <th className="py-2.5 px-2 font-mono">Hr-8</th>
              <th className="py-2.5 px-2 font-bold">Total Target</th>
              <th className="py-2.5 px-2 font-bold text-emerald-600">QC Pass</th>
              <th className="py-2.5 px-2 font-bold text-red-500">Diff</th>
              <th className="py-2.5 px-2 font-bold text-purple-600">Perf %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {linesData.map((l) => {
              const diff = l.actualPacked - l.totalTarget;
              return (
                <tr key={l.line} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="py-3 px-3 text-left">
                    <div className="font-bold text-slate-900 dark:text-white">{l.line}</div>
                    <div className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">{l.buyer}</div>
                    <div className="text-[10px] text-slate-400">
                      Style: {l.style} &bull; PO: {l.poNo}
                    </div>
                  </td>
                  <td className="py-3 px-2 font-mono">{l.smv}</td>
                  <td className="py-3 px-2 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                    {l.qualityCount}/{l.ironCount}/{l.suckerCount}/{l.polyCount}/{l.packingCount} (
                    <span className="font-bold">
                      {l.qualityCount + l.ironCount + l.suckerCount + l.polyCount + l.packingCount}
                    </span>
                    )
                  </td>
                  <td className="py-3 px-2 font-mono font-bold text-slate-800 dark:text-slate-200">
                    {l.targetHour}
                  </td>
                  {l.hours.map((val, idx) => (
                    <td
                      key={idx}
                      className={`py-3 px-2 font-mono ${
                        val >= l.targetHour ? 'font-bold text-emerald-600' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {val}
                    </td>
                  ))}
                  <td className="py-3 px-2 font-bold">{l.totalTarget}</td>
                  <td className="py-3 px-2 font-black text-emerald-600 dark:text-emerald-400">{l.actualPacked}</td>
                  <td
                    className={`py-3 px-2 font-mono font-bold ${
                      diff >= 0 ? 'text-emerald-600' : 'text-red-500'
                    }`}
                  >
                    {diff > 0 ? `+${diff}` : diff}
                  </td>
                  <td className="py-3 px-2 font-bold text-purple-600 dark:text-purple-400">{l.performancePct}%</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-200 bg-slate-50 font-bold dark:border-slate-800 dark:bg-slate-800/40">
              <td colSpan={4} className="py-3 px-3 text-right">
                Floor Total Hourly Output:
              </td>
              {totalHourlyPacked.map((t, idx) => (
                <td key={idx} className="py-3 px-2 font-mono text-blue-600 dark:text-blue-400">
                  {t}
                </td>
              ))}
              <td className="py-3 px-2">{totalTargetSum}</td>
              <td className="py-3 px-2 text-emerald-600">{totalPackedSum}</td>
              <td className="py-3 px-2 text-red-500">{totalPackedSum - totalTargetSum}</td>
              <td className="py-3 px-2 text-purple-600">{overallPerf}%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
