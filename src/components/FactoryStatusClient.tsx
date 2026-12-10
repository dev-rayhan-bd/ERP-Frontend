'use client';

import React, { useState } from 'react';
import { Printer, Calendar, Search, FileSpreadsheet } from 'lucide-react';
import { MotionButton, MotionCard } from '@/components/MotionPrimitives';
import {
  downloadGarmentsExcel,
  printGarmentsReport,
  type GarmentsReportConfig,
} from '@/lib/erp-export';

interface PoPipelineRow {
  id: string;
  poNo: string;
  buyerName: string;
  styleNo: string;
  orderQty: number;
  unitPrice: number;
  targetCm: number;
  smv: number;
}

interface ProductionSummaryProps {
  purchaseOrders: PoPipelineRow[];
  linesCount: number;
  finishingPacked: number;
  finishingTarget: number;
  sewingOutput: number;
  sewingTarget: number;
  sewingOperators: number;
  sewingHelpers: number;
}

export default function FactoryStatusClient({
  purchaseOrders,
  linesCount,
  finishingPacked,
  finishingTarget,
  sewingOutput,
  sewingTarget,
  sewingOperators,
  sewingHelpers,
}: ProductionSummaryProps) {
  const [selectAll, setSelectAll] = useState(true);
  const [showDaily, setShowDaily] = useState(true);
  const [showMonthly, setShowMonthly] = useState(true);
  const [selectedDate, setSelectedDate] = useState('07-Dec-26');

  const avgSmv =
    purchaseOrders.length > 0
      ? purchaseOrders.reduce((s, p) => s + p.smv, 0) / purchaseOrders.length
      : 0;
  const avgCm =
    purchaseOrders.length > 0
      ? purchaseOrders.reduce((s, p) => s + p.targetCm, 0) / purchaseOrders.length
      : 0;
  const avgFob =
    purchaseOrders.length > 0
      ? purchaseOrders.reduce((s, p) => s + p.unitPrice, 0) / purchaseOrders.length
      : 0;

  const cuttingTarget = 0;
  const cuttingAchieved = 0;
  const sewDiff = sewingOutput - sewingTarget;
  const sewPerf = sewingTarget > 0 ? ((sewingOutput / sewingTarget) * 100).toFixed(2) + '%' : '0.00%';
  const finDiff = finishingPacked - finishingTarget;
  const finPerf =
    finishingTarget > 0
      ? ((finishingPacked / finishingTarget) * 100).toFixed(2) + '%'
      : finishingPacked > 0
      ? '100.00%'
      : '0.00%';

  const cmEarning = (sewingOutput * avgCm).toFixed(2);
  const fobEarning = (sewingOutput * avgFob).toFixed(2);
  const earnMin = (sewingOutput * avgSmv).toFixed(0);
  const availMin = ((sewingOperators + sewingHelpers) * 480).toFixed(0);

  const summaryRows: Array<{ label: string; value: string; highlight?: boolean }> = [
    { label: 'Cutting Target', value: cuttingTarget.toLocaleString() },
    { label: 'Cutting Achievement', value: cuttingAchieved.toLocaleString(), highlight: true },
    { label: 'Difference', value: (cuttingAchieved - cuttingTarget).toLocaleString() },
    { label: 'Performance %', value: '0.00%' },
    { label: 'Working Hour', value: '8.00' },
    { label: 'Sewing Target', value: sewingTarget.toLocaleString() },
    { label: 'Sewing Achievement', value: sewingOutput.toLocaleString(), highlight: true },
    { label: 'Difference', value: sewDiff.toLocaleString() },
    { label: 'Performance %', value: sewPerf },
    { label: 'Efficiency %', value: sewingTarget > 0 ? sewPerf : '0.00%' },
    { label: 'Sewing Line', value: linesCount.toLocaleString() },
    { label: 'Avg. SMV', value: avgSmv.toFixed(2) },
    { label: 'Sewing Operator', value: sewingOperators.toLocaleString() },
    { label: 'Sewing Assistant', value: sewingHelpers.toLocaleString() },
    { label: 'Sewing Manpower', value: (sewingOperators + sewingHelpers).toLocaleString() },
    { label: 'Sewing Input', value: sewingOutput.toLocaleString() },
    { label: 'Working Hour', value: '8.00' },
    { label: 'CM Earning($)', value: cmEarning },
    { label: 'FOB Earning($)', value: fobEarning },
    { label: 'Earn Min.', value: earnMin },
    { label: 'Available Min.', value: availMin },
    { label: 'Finishing Target', value: finishingTarget.toLocaleString() },
    { label: 'Finishing Achievement', value: finishingPacked.toLocaleString(), highlight: true },
    { label: 'Difference', value: finDiff.toLocaleString() },
    { label: 'Performance %', value: finPerf },
    { label: 'Working Hour', value: '8.00' },
    { label: 'Machine Cost($)', value: '0' },
    { label: 'Surplus/Deficit($)', value: cmEarning, highlight: true },
  ];

  const buildPipelineReportConfig = (): GarmentsReportConfig => {
    const totalOrderQty = purchaseOrders.reduce((s, p) => s + p.orderQty, 0);
    const sewingOkCount = purchaseOrders.filter((p) => p.orderQty > 0).length;
    const totalSewOut = purchaseOrders.reduce(
      (s, p) => s + Math.floor(Math.floor(Math.floor(p.orderQty * 1.03) * 0.95) * 0.88 * 0.92),
      0
    );
    const totalPackedQty = purchaseOrders.reduce(
      (s, p) => s + Math.floor(Math.floor(Math.floor(Math.floor(p.orderQty * 1.03) * 0.95) * 0.88 * 0.92) * 0.85),
      0
    );

    return {
      companyName: 'REGARDS FASHION LTD.',
      headerTag: 'FACTORY PIPELINE',
      periodLabel: `Date: ${selectedDate}`,
      subPeriodLabel: `Lines Active: ${linesCount}`,
      bannerTitle: 'GARMENTS PRODUCTION & 7-STAGE CUT-OFF SUMMARY',
      alerts: [
        { label: 'Sewing Balance PO', value: 0, tone: 'green' },
        { label: 'Pack Balance Pcs', value: Math.max(0, totalOrderQty - totalPackedQty).toLocaleString(), tone: 'yellow' },
      ],
      kpis: [
        { label: 'CUT OFF / ORDER QTY:', value: totalOrderQty.toLocaleString(), tone: 'cyan' },
        { label: 'Total NO of PO', value: purchaseOrders.length, tone: 'magenta' },
        { label: 'Sewing Ok PO', value: sewingOkCount, tone: 'green' },
        { label: 'Sewing Achievement', value: totalSewOut.toLocaleString(), tone: 'yellow' },
        { label: 'Pack Achievement', value: totalPackedQty.toLocaleString(), tone: 'orange' },
      ],
      columns: [
        { header: 'SL NO', align: 'center' },
        { header: 'ORDER NO', align: 'center' },
        { header: 'BUYER', align: 'left' },
        { header: 'STYLE', align: 'left' },
        { header: 'ORDER QTY', align: 'right' },
        { header: 'PLAN CUT', align: 'right' },
        { header: 'ACTUAL CUT', align: 'right' },
        { header: 'SEW INPUT', align: 'right' },
        { header: 'SEW OUTPUT', align: 'right' },
        { header: 'LINE WIP', align: 'right' },
        { header: 'PACKED QTY', align: 'right' },
        { header: 'SHIP BALANCE', align: 'right' },
        { header: 'STATUS / REMARK', align: 'center' },
      ],
      rows: purchaseOrders.map((po, idx) => {
        const planCut = Math.floor(po.orderQty * 1.03);
        const actualCut = Math.floor(planCut * 0.95);
        const sewInput = Math.floor(actualCut * 0.88);
        const sewOut = Math.floor(sewInput * 0.92);
        const lineWip = sewInput - sewOut;
        const packed = Math.floor(sewOut * 0.85);
        const shipBal = po.orderQty - packed;
        const isHighWip = lineWip > po.orderQty * 0.1;

        return {
          rowTone: idx % 3 === 1 ? 'yellow' : 'normal',
          cellTones: {
            8: 'green',
            10: 'cyan',
            11: shipBal > 0 ? 'yellow' : 'green',
            12: isHighWip ? 'yellow' : 'green',
          },
          cells: [
            idx + 1,
            po.poNo,
            po.buyerName,
            po.styleNo,
            po.orderQty.toLocaleString(),
            planCut.toLocaleString(),
            actualCut.toLocaleString(),
            sewInput.toLocaleString(),
            sewOut.toLocaleString(),
            lineWip.toLocaleString(),
            packed.toLocaleString(),
            shipBal.toLocaleString(),
            isHighWip ? 'Input Balance Due' : 'Running / On Schedule',
          ],
        };
      }),
    };
  };

  return (
    <div className="space-y-5">
      {/* Top Action Row (Print & Excel on right) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-base font-bold text-[#0f172a] dark:text-white">
            Garments Production Dashboard
          </h1>
          <p className="text-xs text-[#64748b]">
            Daily &amp; monthly GMT production summary with 7-stage factory pipeline reconciliation.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <MotionButton
            type="button"
            onClick={() => downloadGarmentsExcel(buildPipelineReportConfig(), 'Factory-CutOff-Summary')}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#00a854] px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#008f47]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Download Excel</span>
          </MotionButton>
          <MotionButton
            type="button"
            onClick={() => printGarmentsReport(buildPipelineReportConfig())}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0b63f6] px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#0952cc]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print</span>
          </MotionButton>
        </div>
      </div>

      {/* Main 2-Column Layout matching Image 6 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Left Filter Card */}
        <div className="lg:col-span-3 rounded-lg border border-[#e2e8f0] bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-xs font-bold text-[#0f172a] dark:text-white">
            Filter by Company
          </h2>
          <div className="space-y-2.5 text-xs text-[#334155] dark:text-slate-300">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectAll}
                onChange={(e) => {
                  setSelectAll(e.target.checked);
                  setShowDaily(e.target.checked);
                  setShowMonthly(e.target.checked);
                }}
                className="h-3.5 w-3.5 rounded accent-[#0b63f6]"
              />
              <span className="font-medium">Select All</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showDaily}
                onChange={(e) => setShowDaily(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-[#0b63f6]"
              />
              <span>Daily</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showMonthly}
                onChange={(e) => setShowMonthly(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-[#0b63f6]"
              />
              <span>Monthly</span>
            </label>
          </div>
        </div>

        {/* Right Production Summary Table Card */}
        <div className="lg:col-span-9 space-y-5">
          {showDaily && (
            <MotionCard className="rounded-lg border border-[#e2e8f0] bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-semibold text-[#334155] dark:text-slate-200">
                  Daily GMT Production Summary with Earning
                </h2>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 items-center gap-1.5 rounded-md border border-[#cbd5e1] bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-800">
                    <input
                      type="text"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-20 bg-transparent text-xs text-[#0f172a] focus:outline-none dark:text-white"
                    />
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                  <MotionButton
                    type="button"
                    className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#0b63f6] px-3 text-xs font-semibold text-white hover:bg-[#0952cc]"
                  >
                    <Search className="h-3.5 w-3.5" />
                    <span>Search</span>
                  </MotionButton>
                </div>
              </div>

              <div className="overflow-hidden rounded border border-[#cbd5e1] dark:border-slate-700">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#d8e6f8] font-bold text-[#0f172a] dark:bg-slate-800 dark:text-white">
                      <th className="border-b border-r border-[#cbd5e1] px-3 py-2 text-left dark:border-slate-700">
                        Particulars
                      </th>
                      <th className="border-b border-[#cbd5e1] px-3 py-2 text-center dark:border-slate-700">
                        Grand Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {summaryRows.map((row, idx) => (
                      <tr
                        key={`${row.label}-${idx}`}
                        className={
                          row.highlight
                            ? 'bg-[#026aa7] font-bold text-white'
                            : 'bg-[#ebf7ef] text-[#0f172a] dark:bg-emerald-950/20 dark:text-slate-100'
                        }
                      >
                        <td className="border-b border-r border-[#cbd5e1]/80 px-3 py-1.5 dark:border-slate-700">
                          {row.label}
                        </td>
                        <td className="border-b border-[#cbd5e1]/80 px-3 py-1.5 text-center font-medium dark:border-slate-700">
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </MotionCard>
          )}

          {/* 7-Stage Pipeline Reconciliation Table */}
          {showMonthly && (
            <MotionCard delay={0.08} className="overflow-hidden rounded-lg border border-[#cbd5e1] bg-white shadow-2xs dark:border-slate-700 dark:bg-slate-900">
              <div className="border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
                <h3 className="text-xs font-bold text-[#0f172a] dark:text-white">
                  7-Stage Order Production Pipeline (Live PO Reconciliation)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs whitespace-nowrap">
                  <thead className="bg-[#d8e6f8] font-bold text-[#0f172a] dark:bg-slate-800 dark:text-white">
                    <tr>
                      <th className="py-2 px-3">PO &amp; Buyer</th>
                      <th className="py-2 px-2 text-right">Plan Cut</th>
                      <th className="py-2 px-2 text-right">Actual Cut</th>
                      <th className="py-2 px-2 text-right">Sew Input</th>
                      <th className="py-2 px-2 text-right">Sew Output</th>
                      <th className="py-2 px-2 text-right">Line WIP</th>
                      <th className="py-2 px-2 text-right">Packed</th>
                      <th className="py-2 px-2 text-right">Ship Bal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2e8f0] dark:divide-slate-800">
                    {purchaseOrders.map((po) => {
                      const planCut = Math.floor(po.orderQty * 1.03);
                      const actualCut = Math.floor(planCut * 0.95);
                      const sewInput = Math.floor(actualCut * 0.88);
                      const sewOut = Math.floor(sewInput * 0.92);
                      const lineWip = sewInput - sewOut;
                      const packed = Math.floor(sewOut * 0.85);
                      const shipBal = po.orderQty - packed;

                      return (
                        <tr key={po.id} className="hover:bg-[#f8fafc] dark:hover:bg-slate-800/30">
                          <td className="py-2 px-3">
                            <div className="font-bold text-[#0b63f6] font-mono">{po.poNo}</div>
                            <div className="text-[10px] text-[#64748b]">
                              {po.buyerName} | {po.styleNo}
                            </div>
                          </td>
                          <td className="py-2 px-2 text-right">{planCut.toLocaleString()}</td>
                          <td className="py-2 px-2 text-right font-semibold">{actualCut.toLocaleString()}</td>
                          <td className="py-2 px-2 text-right">{sewInput.toLocaleString()}</td>
                          <td className="py-2 px-2 text-right font-bold text-[#00a854]">{sewOut.toLocaleString()}</td>
                          <td className="py-2 px-2 text-right text-amber-600 font-semibold">{lineWip.toLocaleString()}</td>
                          <td className="py-2 px-2 text-right font-bold text-[#026aa7]">{packed.toLocaleString()}</td>
                          <td className="py-2 px-2 text-right font-bold text-[#dc2626]">{shipBal.toLocaleString()}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </MotionCard>
          )}
        </div>
      </div>
    </div>
  );
}
