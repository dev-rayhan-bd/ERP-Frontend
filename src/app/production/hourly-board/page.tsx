'use client';

import React, { useEffect, useState } from 'react';
import { Tv, Printer, FileSpreadsheet, Play, AlertCircle, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';
import { api } from '@/lib/api-client';
import {
  downloadGarmentsExcel,
  printGarmentsReport,
  type GarmentsReportConfig,
} from '@/lib/erp-export';

interface LineSlot {
  hour: string;
  target: number;
  actual: number;
}

interface LineProduction {
  lineNo: string;
  styleNo: string;
  buyer: string;
  smv: number;
  operators: number;
  helpers: number;
  hourlyTarget: number;
  dayTarget: number;
  slots: LineSlot[];
}

export default function HourlyBoardPage() {
  const [lines, setLines] = useState<LineProduction[]>([
    {
      lineNo: 'Line-01',
      styleNo: 'PU0481UOAY17',
      buyer: 'AURORA TEXTILES',
      smv: 6.5,
      operators: 28,
      helpers: 6,
      hourlyTarget: 175,
      dayTarget: 1400,
      slots: [
        { hour: '08:00 - 09:00', target: 175, actual: 182 },
        { hour: '09:00 - 10:00', target: 175, actual: 178 },
        { hour: '10:00 - 11:00', target: 175, actual: 165 },
        { hour: '11:00 - 12:00', target: 175, actual: 170 },
        { hour: '12:00 - 01:00', target: 175, actual: 180 },
        { hour: '02:00 - 03:00', target: 175, actual: 150 }, // Alert (<85%)
        { hour: '03:00 - 04:00', target: 175, actual: 172 },
        { hour: '04:00 - 05:00', target: 175, actual: 168 },
      ],
    },
    {
      lineNo: 'Line-02',
      styleNo: '1702-12',
      buyer: 'ZENITH APPAREL CO.',
      smv: 5.2,
      operators: 26,
      helpers: 4,
      hourlyTarget: 210,
      dayTarget: 1680,
      slots: [
        { hour: '08:00 - 09:00', target: 210, actual: 215 },
        { hour: '09:00 - 10:00', target: 210, actual: 205 },
        { hour: '10:00 - 11:00', target: 210, actual: 212 },
        { hour: '11:00 - 12:00', target: 210, actual: 198 },
        { hour: '12:00 - 01:00', target: 210, actual: 220 },
        { hour: '02:00 - 03:00', target: 210, actual: 208 },
        { hour: '03:00 - 04:00', target: 210, actual: 215 },
        { hour: '04:00 - 05:00', target: 210, actual: 200 },
      ],
    },
  ]);

  useEffect(() => {
    api
      .get<Array<{
        line?: { lineNumber: string };
        purchaseOrder?: { buyer?: { name: string }; style?: { styleNo: string; smv?: number } };
        operatorsCount: number;
        helpersCount: number;
        hourlyTarget: number;
        totalDailyTarget: number;
        hourlyOutputs?: Array<{ hourSlot: number; actualOutput: number }>;
      }>>('/production/sewing-targets?limit=20')
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setLines(
            res.data.map((t) => ({
              lineNo: t.line?.lineNumber || 'Line-01',
              styleNo: t.purchaseOrder?.style?.styleNo || '-',
              buyer: t.purchaseOrder?.buyer?.name || '-',
              smv: Number(t.purchaseOrder?.style?.smv || 5.0),
              operators: t.operatorsCount,
              helpers: t.helpersCount,
              hourlyTarget: t.hourlyTarget,
              dayTarget: t.totalDailyTarget,
              slots: (t.hourlyOutputs || []).map((h) => ({
                hour: `Hour ${h.hourSlot}`,
                target: t.hourlyTarget,
                actual: h.actualOutput,
              })),
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      {/* Top TV Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center space-x-3">
          <div className="rounded-lg bg-red-600 p-2 text-white">
            <Tv className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Hourly Realtime Sewing Production Board (Live TV)
            </h1>
            <p className="text-xs text-slate-500">
              Floor monitoring display with automated 10-hour slot tracking and visual alert thresholds.
            </p>
          </div>
        </div>

        {/* Legend + Print / Excel */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <div className="flex items-center space-x-1.5">
            <span className="h-3 w-3 rounded-full bg-emerald-500"></span>
            <span>Achieved (&ge;100%)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="h-3 w-3 rounded-full bg-amber-500"></span>
            <span>Warning (85% - 99%)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="h-3 w-3 rounded-full bg-red-500"></span>
            <span>Bottleneck (&lt;85%)</span>
          </div>
          {(() => {
            const buildSewingBoardConfig = (): GarmentsReportConfig => {
              const totalTgt = lines.reduce((s, l) => s + l.hourlyTarget * l.slots.length, 0);
              const totalAct = lines.reduce(
                (s, l) => s + l.slots.reduce((ss, sl) => ss + sl.actual, 0),
                0
              );
              return {
                headerTag: 'SEWING FLOOR',
                periodLabel: `Active Lines: ${lines.length}`,
                subPeriodLabel: '8-Hour Realtime Track',
                bannerTitle: 'HOURLY REALTIME SEWING PRODUCTION SUMMARY',
                alerts: [
                  { label: 'Target vs Actual Variance', value: totalAct - totalTgt, tone: totalAct >= totalTgt ? 'green' : 'yellow' },
                ],
                kpis: [
                  { label: 'TOTAL SEWING ACTUAL:', value: totalAct.toLocaleString(), tone: 'cyan' },
                  { label: 'Target Cumulative', value: totalTgt.toLocaleString(), tone: 'green' },
                  { label: 'Running Lines', value: lines.length, tone: 'magenta' },
                ],
                columns: [
                  { header: 'LINE', align: 'center' },
                  { header: 'BUYER', align: 'left' },
                  { header: 'STYLE', align: 'center' },
                  { header: 'SMV', align: 'center' },
                  { header: 'OP/HLP', align: 'center' },
                  ...lines[0].slots.map((s) => ({ header: s.hour.split(' ')[0], align: 'right' as const })),
                  { header: 'TOTAL ACTUAL', align: 'right' },
                  { header: 'EFF %', align: 'center' },
                ],
                rows: lines.map((l) => {
                  const tot = l.slots.reduce((a, b) => a + b.actual, 0);
                  const eff = ((tot * l.smv) / ((l.operators + l.helpers) * l.slots.length * 60)) * 100;
                  return {
                    rowTone: eff < 70 ? 'yellow' : 'normal',
                    cellTones: {
                      [5 + l.slots.length]: 'cyan',
                      [6 + l.slots.length]: eff >= 75 ? 'green' : 'yellow',
                    },
                    cells: [
                      l.lineNo,
                      l.buyer,
                      l.styleNo,
                      l.smv,
                      `${l.operators}+${l.helpers}`,
                      ...l.slots.map((s) => s.actual),
                      tot,
                      `${eff.toFixed(1)}%`,
                    ],
                  };
                }),
              };
            };
            return (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => downloadGarmentsExcel(buildSewingBoardConfig(), 'Hourly-Sewing-Board')}
                  className="inline-flex items-center gap-1 rounded-md bg-[#00a854] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#008f47]"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  <span>Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => printGarmentsReport(buildSewingBoardConfig())}
                  className="inline-flex items-center gap-1 rounded-md bg-[#0b63f6] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0952cc]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print</span>
                </button>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Line Monitoring Cards */}
      <div className="space-y-6">
        {lines.map((line) => {
          const totalActual = line.slots.reduce((acc, s) => acc + s.actual, 0);
          const totalTargetSoFar = line.slots.length * line.hourlyTarget;
          const variance = totalActual - totalTargetSoFar;
          const efficiency =
            (totalActual * line.smv) / ((line.operators + line.helpers) * line.slots.length * 60) * 100;

          return (
            <div
              key={line.lineNo}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-md overflow-hidden"
            >
              {/* Line Header */}
              <div className="bg-slate-900 text-white p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <span className="rounded bg-blue-600 px-3 py-1 text-sm font-black tracking-wider">
                    {line.lineNo}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold">{line.styleNo}</h3>
                    <p className="text-xs text-slate-400">{line.buyer}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-6 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">SMV</span>
                    <span className="font-bold">{line.smv} min</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">MANPOWER</span>
                    <span className="font-bold">{line.operators} OP + {line.helpers} HP ({line.operators + line.helpers})</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">TGT / HR</span>
                    <span className="font-bold text-amber-400">{line.hourlyTarget} Pcs</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">ACTUAL PROD</span>
                    <span className="font-bold text-emerald-400 text-sm">{totalActual} Pcs</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">VARIANCE</span>
                    <span className={`font-bold ${variance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {variance >= 0 ? `+${variance}` : variance}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">LINE EFFICIENCY</span>
                    <span className="font-black text-sm text-blue-400">{efficiency.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              {/* Hourly Slot Matrix */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-800 text-center">
                {line.slots.map((s, idx) => {
                  const pct = (s.actual / s.target) * 100;
                  const isRed = pct < 85;
                  const isAmber = pct >= 85 && pct < 100;

                  return (
                    <div
                      key={idx}
                      className={`p-3.5 transition-colors ${
                        isRed
                          ? 'bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200'
                          : isAmber
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                          : 'bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-200'
                      }`}
                    >
                      <span className="text-[10px] font-semibold block text-slate-500 dark:text-slate-400 mb-1">
                        Hr {idx + 1}
                      </span>
                      <div className="text-base font-black">{s.actual}</div>
                      <div className="text-[10px] text-slate-500 font-medium">Tgt: {s.target}</div>
                      <div className="mt-1">
                        <span
                          className={`inline-block text-[10px] font-black rounded px-1.5 py-0.5 ${
                            isRed
                              ? 'bg-red-600 text-white'
                              : isAmber
                              ? 'bg-amber-500 text-white'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {pct.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
