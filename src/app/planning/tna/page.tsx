'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { api } from '@/lib/api-client';
import {
  Calendar,
  Plus,
  Filter,
  RotateCcw,
  Search,
  FileSpreadsheet,
  Printer,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
} from 'lucide-react';
import {
  downloadGarmentsExcel,
  printGarmentsReport,
  type GarmentsReportConfig,
} from '@/lib/erp-export';

export default function TnaDashboardPage() {
  const [activeTab, setActiveTab] = useState<'job-list' | 'request-list' | 'missing-date' | 'critical-job'>('job-list');
  const [opmFrom, setOpmFrom] = useState('');
  const [opmTo, setOpmTo] = useState('');
  const [planFrom, setPlanFrom] = useState('');
  const [planTo, setPlanTo] = useState('');
  const [factory, setFactory] = useState('');
  const [buyer, setBuyer] = useState('');
  const [style, setStyle] = useState('');
  const [myJobOnly, setMyJobOnly] = useState(false);
  const [liveMilestones, setLiveMilestones] = useState<typeof jobMilestones | null>(null);

  useEffect(() => {
    api
      .get<Array<{
        id: string;
        jobNo: string;
        poNo: string;
        styleNo: string;
        buyerName: string;
        factory: string;
        orderQty: number;
        taskName: string;
        planDate: string;
        actualDate?: string | null;
        status: string;
        remarks?: string | null;
      }>>('/planning/tna?limit=100')
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setLiveMilestones(
            res.data.map((t, i) => ({
              sl: i + 1,
              comment: t.remarks || t.status,
              delMonth: 'Dec-2026',
              shipDate: t.planDate?.slice(0, 10) || '-',
              factory: t.factory || 'Regards Fashion Ltd.',
              buyer: t.buyerName,
              jobNo: t.jobNo,
              poNo: t.poNo,
              styleNo: t.styleNo,
              orderQty: t.orderQty,
              taskName: t.taskName,
              planDate: t.planDate?.slice(0, 10) || '-',
              d2g: 0,
              askingDt: t.actualDate ? t.actualDate.slice(0, 10) : '-',
              cf: 'OK',
              notes: t.remarks || '-',
              changedBy: 'PLANNER',
              status: t.status,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const jobMilestones = [
    {
      sl: 1,
      comment: 'Bulk Ready',
      delMonth: 'Dec-2026',
      shipDate: '15-Dec-2026',
      factory: 'Regards Fashion Ltd.',
      buyer: 'AURORA TEXTILES',
      jobNo: '26-AU-0001',
      poNo: 'PO-2026-00412',
      styleNo: 'PU0481UOAY17',
      orderQty: 25000,
      taskName: 'Lab Dip Submission & Approval',
      planDate: '10-Nov-2026',
      d2g: 0,
      askingDt: '12-Nov-2026',
      cf: 'OK',
      notes: 'Approved shade B',
      changedBy: 'REGARDSTECH',
      status: 'Completed',
    },
    {
      sl: 2,
      comment: 'On Track',
      delMonth: 'Dec-2026',
      shipDate: '15-Dec-2026',
      factory: 'Regards Fashion Ltd.',
      buyer: 'AURORA TEXTILES',
      jobNo: '26-AU-0001',
      poNo: 'PO-2026-00412',
      styleNo: 'PU0481UOAY17',
      orderQty: 25000,
      taskName: 'Bulk Fabric In-House',
      planDate: '20-Nov-2026',
      d2g: 0,
      askingDt: '22-Nov-2026',
      cf: 'OK',
      notes: 'Lot verified',
      changedBy: 'PLANNER',
      status: 'Completed',
    },
    {
      sl: 3,
      comment: 'Line Running',
      delMonth: 'Dec-2026',
      shipDate: '15-Dec-2026',
      factory: 'Regards Fashion Ltd.',
      buyer: 'AURORA TEXTILES',
      jobNo: '26-AU-0001',
      poNo: 'PO-2026-00412',
      styleNo: 'PU0481UOAY17',
      orderQty: 25000,
      taskName: 'Sewing Commencement Date',
      planDate: '27-Nov-2026',
      d2g: 1,
      askingDt: '-',
      cf: 'L1',
      notes: 'Floor-01 Line-01 active',
      changedBy: 'PRODUCTION',
      status: 'In Progress',
    },
    {
      sl: 4,
      comment: 'Upcoming',
      delMonth: 'Dec-2026',
      shipDate: '15-Dec-2026',
      factory: 'Regards Fashion Ltd.',
      buyer: 'AURORA TEXTILES',
      jobNo: '26-AU-0001',
      poNo: 'PO-2026-00412',
      styleNo: 'PU0481UOAY17',
      orderQty: 25000,
      taskName: 'Final Inspection Date (FRI)',
      planDate: '12-Dec-2026',
      d2g: 5,
      askingDt: '-',
      cf: 'QA',
      notes: 'Buyer QA scheduled',
      changedBy: 'SUPERADMIN',
      status: 'Pending',
    },
  ];

  const pendingRequests = [
    {
      id: '1',
      jobNo: '26-AU-0001',
      buyer: 'AURORA TEXTILES',
      style: 'PU0481UOAY17',
      taskName: 'Sewing Date Re-Scheduling Request',
      requestedBy: 'Floor Production Admin',
      date: '26-Nov-2026',
      reason: 'Fabric shade variation resolved, line clearance granted',
    },
    {
      id: '2',
      jobNo: '26-NO-0004',
      buyer: 'ZENITH APPAREL CO.',
      style: 'NK-8841-B',
      taskName: 'Trims Delay Waiver Request',
      requestedBy: 'Merchandiser (REGARDS TECH)',
      date: '25-Nov-2026',
      reason: 'Care label delayed at port clearance by 2 days',
    },
  ];

  const criticalJobs = [
    {
      jobNo: '26-NO-0004',
      buyer: 'ZENITH APPAREL CO.',
      style: 'NK-8841-B',
      poNo: 'PO-2026-00488',
      orderQty: 18000,
      shipmentDate: '10-Dec-2026',
      criticalReason: 'Trims In-House milestone overdue by 2 days',
      urgency: 'HIGH CRITICAL',
    },
    {
      jobNo: '26-GL-0007',
      buyer: 'VANGUARD FASHION LTD.',
      style: 'GR-TEE-2026',
      poNo: 'PO-2026-00510',
      orderQty: 15000,
      shipmentDate: '20-Dec-2026',
      criticalReason: 'Lab dip revision 2 pending buyer color signoff',
      urgency: 'MEDIUM ALERT',
    },
  ];

  const filteredJobs = useMemo(() => {
    const source = liveMilestones ?? jobMilestones;
    return source.filter((j) => {
      if (factory && j.factory !== factory) return false;
      if (buyer && j.buyer !== buyer) return false;
      if (style && j.styleNo !== style) return false;
      if (myJobOnly && j.changedBy !== 'SUPERADMIN') return false;
      return true;
    });
  }, [liveMilestones, factory, buyer, style, myJobOnly]);

  const handleClear = () => {
    setOpmFrom('');
    setOpmTo('');
    setPlanFrom('');
    setPlanTo('');
    setFactory('');
    setBuyer('');
    setStyle('');
    setMyJobOnly(false);
  };

  return (
    <div className="space-y-4">
      {/* Top Sub-Navigation Tabs matching Image 7 */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#f1f5f9] p-1 w-fit dark:bg-slate-900">
        {[
          { id: 'job-list', label: 'Job List' },
          { id: 'request-list', label: 'Request List' },
          { id: 'missing-date', label: 'Missing Actual Date' },
          { id: 'critical-job', label: 'Critical Job List' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-white text-[#0f172a] shadow-2xs dark:bg-slate-800 dark:text-white'
                : 'text-[#475569] hover:text-[#0f172a] dark:text-slate-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter Rows matching Image 7 */}
      <div className="space-y-2.5 text-xs">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          <div className="flex h-8 items-center gap-2 rounded-md border border-[#cbd5e1] bg-white px-2.5 dark:border-slate-700 dark:bg-slate-900">
            <span className="shrink-0 text-[11px] font-medium text-[#475569]">OPM From</span>
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Pick a month"
              value={opmFrom}
              onChange={(e) => setOpmFrom(e.target.value)}
              className="w-full bg-transparent text-xs text-[#0f172a] placeholder:text-slate-400 focus:outline-none dark:text-white"
            />
          </div>
          <div className="flex h-8 items-center gap-2 rounded-md border border-[#cbd5e1] bg-white px-2.5 dark:border-slate-700 dark:bg-slate-900">
            <span className="shrink-0 text-[11px] font-medium text-[#475569]">OPM To</span>
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Pick a month"
              value={opmTo}
              onChange={(e) => setOpmTo(e.target.value)}
              className="w-full bg-transparent text-xs text-[#0f172a] placeholder:text-slate-400 focus:outline-none dark:text-white"
            />
          </div>
          <div className="flex h-8 items-center gap-2 rounded-md border border-[#cbd5e1] bg-white px-2.5 dark:border-slate-700 dark:bg-slate-900">
            <span className="shrink-0 text-[11px] font-medium text-[#475569]">Plan From</span>
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Pick a date"
              value={planFrom}
              onChange={(e) => setPlanFrom(e.target.value)}
              className="w-full bg-transparent text-xs text-[#0f172a] placeholder:text-slate-400 focus:outline-none dark:text-white"
            />
          </div>
          <div className="flex h-8 items-center gap-2 rounded-md border border-[#cbd5e1] bg-white px-2.5 dark:border-slate-700 dark:bg-slate-900">
            <span className="shrink-0 text-[11px] font-medium text-[#475569]">Plan To</span>
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Pick a date"
              value={planTo}
              onChange={(e) => setPlanTo(e.target.value)}
              className="w-full bg-transparent text-xs text-[#0f172a] placeholder:text-slate-400 focus:outline-none dark:text-white"
            />
          </div>
          <div className="flex h-8 items-center gap-1">
            <div className="flex h-full flex-1 items-center gap-1.5 rounded-md border border-[#cbd5e1] bg-white px-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="shrink-0 text-[11px] font-medium text-[#475569]">Factory</span>
              <select
                value={factory}
                onChange={(e) => setFactory(e.target.value)}
                className="w-full bg-transparent text-xs text-[#0f172a] focus:outline-none dark:text-white"
              >
                <option value="">Select factory</option>
                <option value="Regards Fashion Ltd.">Regards Fashion Ltd.</option>
              </select>
            </div>
            <button
              type="button"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#cbd5e1] bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex h-8 items-center gap-1">
            <div className="flex h-full flex-1 items-center gap-1.5 rounded-md border border-[#cbd5e1] bg-white px-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="shrink-0 text-[11px] font-medium text-[#475569]">Buyer</span>
              <select
                value={buyer}
                onChange={(e) => setBuyer(e.target.value)}
                className="w-full bg-transparent text-xs text-[#0f172a] focus:outline-none dark:text-white"
              >
                <option value="">Select buyer</option>
                <option value="AURORA TEXTILES">AURORA TEXTILES</option>
                <option value="ZENITH APPAREL CO.">ZENITH APPAREL CO.</option>
              </select>
            </div>
            <button
              type="button"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#cbd5e1] bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex h-8 items-center gap-1">
            <div className="flex h-full flex-1 items-center gap-1.5 rounded-md border border-[#cbd5e1] bg-white px-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="shrink-0 text-[11px] font-medium text-[#475569]">Style</span>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full bg-transparent text-xs text-[#0f172a] focus:outline-none dark:text-white"
              >
                <option value="">Select style</option>
                <option value="PU0481UOAY17">PU0481UOAY17</option>
              </select>
            </div>
            <button
              type="button"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#cbd5e1] bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex h-8 items-center">
            <label className="flex items-center gap-2 text-xs text-[#334155] cursor-pointer dark:text-slate-300">
              <input
                type="checkbox"
                checked={myJobOnly}
                onChange={(e) => setMyJobOnly(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-[#0b63f6]"
              />
              <span className="font-medium text-[#0b63f6]">My Job</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#cbd5e1] bg-white px-3 text-xs font-medium text-[#334155] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Filter className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#cbd5e1] bg-white px-3 text-xs font-medium text-[#334155] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
            <button
              type="button"
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#0b63f6] px-3.5 text-xs font-semibold text-white hover:bg-[#0952cc]"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const buildTnaReport = (): GarmentsReportConfig => {
                  const rowsToExport = filteredJobs.filter((j) =>
                    activeTab === 'missing-date' ? j.askingDt === '-' : true
                  );
                  const totalQty = rowsToExport.reduce((s, r) => s + r.orderQty, 0);
                  const completeCount = rowsToExport.filter((r) => /complete/i.test(r.status)).length;
                  const delayCount = rowsToExport.filter((r) => /delay/i.test(r.status)).length;
                  return {
                    headerTag: buyer || 'ALL BUYERS TNA',
                    periodLabel: `Tab: ${activeTab.toUpperCase()}`,
                    subPeriodLabel: `Rows: ${rowsToExport.length}`,
                    bannerTitle: 'TIME & ACTION (TNA) MILESTONE SUMMARY',
                    alerts: [
                      { label: 'Delay Tasks Alert', value: delayCount, tone: delayCount > 0 ? 'red' : 'green' },
                      { label: 'Missing Actual Date', value: rowsToExport.filter((r) => r.askingDt === '-').length, tone: 'yellow' },
                    ],
                    kpis: [
                      { label: 'TOTAL ORDER QTY:', value: totalQty.toLocaleString(), tone: 'cyan' },
                      { label: 'Total TNA Tasks', value: rowsToExport.length, tone: 'magenta' },
                      { label: 'Complete Tasks', value: completeCount, tone: 'green' },
                      { label: 'Delayed Tasks', value: delayCount, tone: delayCount > 0 ? 'orange' : 'green' },
                    ],
                    columns: [
                      { header: 'SL', align: 'center' },
                      { header: 'COMMENT', align: 'center' },
                      { header: 'DEL MONTH', align: 'center' },
                      { header: 'SHIP DATE', align: 'center' },
                      { header: 'BUYER', align: 'left' },
                      { header: 'JOB NO', align: 'center' },
                      { header: 'PO NO', align: 'center' },
                      { header: 'STYLE NO', align: 'center' },
                      { header: 'ORDER QTY', align: 'right' },
                      { header: 'TASK NAME', align: 'left' },
                      { header: 'PLAN DATE', align: 'center' },
                      { header: 'ACTUAL DATE', align: 'center' },
                      { header: 'STATUS', align: 'center' },
                    ],
                    rows: rowsToExport.map((j) => ({
                      rowTone: /delay/i.test(j.status) ? 'yellow' : 'normal',
                      cellTones: {
                        12: /complete/i.test(j.status) ? 'green' : /delay/i.test(j.status) ? 'red' : 'yellow',
                      },
                      cells: [
                        j.sl,
                        j.comment,
                        j.delMonth,
                        j.shipDate,
                        j.buyer,
                        j.jobNo,
                        j.poNo,
                        j.styleNo,
                        j.orderQty.toLocaleString(),
                        j.taskName,
                        j.planDate,
                        j.askingDt,
                        j.status,
                      ],
                    })),
                  };
                };
                downloadGarmentsExcel(buildTnaReport(), 'TNA-Milestone-Summary');
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#00a854] px-3.5 text-xs font-semibold text-white hover:bg-[#008f47]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const rowsToExport = filteredJobs.filter((j) =>
                  activeTab === 'missing-date' ? j.askingDt === '-' : true
                );
                const totalQty = rowsToExport.reduce((s, r) => s + r.orderQty, 0);
                const completeCount = rowsToExport.filter((r) => /complete/i.test(r.status)).length;
                const delayCount = rowsToExport.filter((r) => /delay/i.test(r.status)).length;
                printGarmentsReport({
                  headerTag: buyer || 'ALL BUYERS TNA',
                  periodLabel: `Tab: ${activeTab.toUpperCase()}`,
                  subPeriodLabel: `Rows: ${rowsToExport.length}`,
                  bannerTitle: 'TIME & ACTION (TNA) MILESTONE SUMMARY',
                  alerts: [
                    { label: 'Delay Tasks Alert', value: delayCount, tone: delayCount > 0 ? 'red' : 'green' },
                    { label: 'Missing Actual Date', value: rowsToExport.filter((r) => r.askingDt === '-').length, tone: 'yellow' },
                  ],
                  kpis: [
                    { label: 'TOTAL ORDER QTY:', value: totalQty.toLocaleString(), tone: 'cyan' },
                    { label: 'Total TNA Tasks', value: rowsToExport.length, tone: 'magenta' },
                    { label: 'Complete Tasks', value: completeCount, tone: 'green' },
                    { label: 'Delayed Tasks', value: delayCount, tone: delayCount > 0 ? 'orange' : 'green' },
                  ],
                  columns: [
                    { header: 'SL', align: 'center' },
                    { header: 'COMMENT', align: 'center' },
                    { header: 'DEL MONTH', align: 'center' },
                    { header: 'SHIP DATE', align: 'center' },
                    { header: 'BUYER', align: 'left' },
                    { header: 'JOB NO', align: 'center' },
                    { header: 'PO NO', align: 'center' },
                    { header: 'STYLE NO', align: 'center' },
                    { header: 'ORDER QTY', align: 'right' },
                    { header: 'TASK NAME', align: 'left' },
                    { header: 'PLAN DATE', align: 'center' },
                    { header: 'ACTUAL DATE', align: 'center' },
                    { header: 'STATUS', align: 'center' },
                  ],
                  rows: rowsToExport.map((j) => ({
                    rowTone: /delay/i.test(j.status) ? 'yellow' : 'normal',
                    cellTones: {
                      12: /complete/i.test(j.status) ? 'green' : /delay/i.test(j.status) ? 'red' : 'yellow',
                    },
                    cells: [
                      j.sl,
                      j.comment,
                      j.delMonth,
                      j.shipDate,
                      j.buyer,
                      j.jobNo,
                      j.poNo,
                      j.styleNo,
                      j.orderQty.toLocaleString(),
                      j.taskName,
                      j.planDate,
                      j.askingDt,
                      j.status,
                    ],
                  })),
                });
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-slate-800 px-3 text-xs font-semibold text-white hover:bg-slate-900"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tab 1 & Tab 3: Job List / Missing Actual Date Table */}
      {(activeTab === 'job-list' || activeTab === 'missing-date') && (
        <div className="space-y-3">
          <div className="overflow-hidden rounded-lg border border-[#e2e8f0] bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] whitespace-nowrap">
                <thead className="border-b border-[#e2e8f0] bg-[#f8fafc] font-semibold text-[#334155] dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                  <tr>
                    <th className="py-2.5 px-3">SL</th>
                    <th className="py-2.5 px-3">Comment</th>
                    <th className="py-2.5 px-3">Del. Month</th>
                    <th className="py-2.5 px-3">Shipment Date</th>
                    <th className="py-2.5 px-3">Factory</th>
                    <th className="py-2.5 px-3">Buyer</th>
                    <th className="py-2.5 px-3">Job Number</th>
                    <th className="py-2.5 px-3">PO&apos;s</th>
                    <th className="py-2.5 px-3">Style No.</th>
                    <th className="py-2.5 px-3 text-right">Order Qty</th>
                    <th className="py-2.5 px-3">Task name</th>
                    <th className="py-2.5 px-3">Plan Date</th>
                    <th className="py-2.5 px-3 text-center">D2G</th>
                    <th className="py-2.5 px-3">Asking (Dt)</th>
                    <th className="py-2.5 px-3">C.F.</th>
                    <th className="py-2.5 px-3">Notes</th>
                    <th className="py-2.5 px-3">Changed By</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0] dark:divide-slate-800">
                  {filteredJobs
                    .filter((j) => (activeTab === 'missing-date' ? j.askingDt === '-' : true))
                    .map((j) => (
                      <tr key={j.sl} className="hover:bg-[#f8fafc] dark:hover:bg-slate-800/30">
                        <td className="py-2.5 px-3 text-[#64748b]">{j.sl}</td>
                        <td className="py-2.5 px-3">{j.comment}</td>
                        <td className="py-2.5 px-3">{j.delMonth}</td>
                        <td className="py-2.5 px-3 font-mono">{j.shipDate}</td>
                        <td className="py-2.5 px-3">{j.factory}</td>
                        <td className="py-2.5 px-3 font-medium">{j.buyer}</td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-[#0b63f6]">{j.jobNo}</td>
                        <td className="py-2.5 px-3 font-mono">{j.poNo}</td>
                        <td className="py-2.5 px-3 font-mono">{j.styleNo}</td>
                        <td className="py-2.5 px-3 text-right font-semibold">{j.orderQty.toLocaleString()}</td>
                        <td className="py-2.5 px-3 font-medium text-[#0f172a] dark:text-white">{j.taskName}</td>
                        <td className="py-2.5 px-3 font-mono">{j.planDate}</td>
                        <td className="py-2.5 px-3 text-center font-semibold">{j.d2g}</td>
                        <td className="py-2.5 px-3 font-mono">{j.askingDt}</td>
                        <td className="py-2.5 px-3">{j.cf}</td>
                        <td className="py-2.5 px-3 text-[#64748b]">{j.notes}</td>
                        <td className="py-2.5 px-3 font-mono">{j.changedBy}</td>
                        <td className="py-2.5 px-3 text-center">
                          <span
                            className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold ${
                              j.status === 'Completed'
                                ? 'bg-[#ebf7ef] text-[#15803d]'
                                : j.status === 'In Progress'
                                ? 'bg-[#eff6ff] text-[#0b63f6]'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {j.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination Bar matching Image 7 */}
          <div className="flex items-center justify-end gap-4 text-xs text-[#475569] dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span>Rows per page</span>
              <span className="rounded-md border border-[#cbd5e1] bg-white px-2.5 py-1 text-xs font-medium text-[#0f172a] dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                100
              </span>
            </div>
            <span>Page 1 of 1</span>
            <div className="flex items-center gap-1">
              <button type="button" className="rounded border border-[#e2e8f0] p-1 text-slate-400">
                <ChevronsLeft className="h-3.5 w-3.5" />
              </button>
              <button type="button" className="rounded border border-[#e2e8f0] p-1 text-slate-400">
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button type="button" className="rounded border border-[#e2e8f0] p-1 text-slate-400">
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button type="button" className="rounded border border-[#e2e8f0] p-1 text-slate-400">
                <ChevronsRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Request List */}
      {activeTab === 'request-list' && (
        <div className="overflow-hidden rounded-lg border border-[#e2e8f0] bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e2e8f0] bg-[#d8e6f8] font-bold text-[#0f172a] dark:border-slate-800 dark:bg-slate-800 dark:text-white">
                <tr>
                  <th className="py-2.5 px-3">SL</th>
                  <th className="py-2.5 px-3">Job Number</th>
                  <th className="py-2.5 px-3">Buyer</th>
                  <th className="py-2.5 px-3">Style</th>
                  <th className="py-2.5 px-3">Requested Action</th>
                  <th className="py-2.5 px-3">Submitted By</th>
                  <th className="py-2.5 px-3">Reason</th>
                  <th className="py-2.5 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0] dark:divide-slate-800">
                {pendingRequests.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-[#f8fafc] dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 text-[#64748b]">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{r.jobNo}</td>
                    <td className="py-2.5 px-3 font-semibold">{r.buyer}</td>
                    <td className="py-2.5 px-3">{r.style}</td>
                    <td className="py-2.5 px-3 font-medium text-amber-700">{r.taskName}</td>
                    <td className="py-2.5 px-3 text-[#64748b]">{r.requestedBy}</td>
                    <td className="py-2.5 px-3 text-[#64748b] max-w-xs">{r.reason}</td>
                    <td className="py-2.5 px-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button type="button" className="rounded bg-[#00a854] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#008f47]">
                          Approve
                        </button>
                        <button type="button" className="rounded border border-red-300 px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50">
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Critical Job List */}
      {activeTab === 'critical-job' && (
        <div className="overflow-hidden rounded-lg border border-red-200 bg-white shadow-2xs dark:border-red-900/60 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e2e8f0] bg-[#d8e6f8] font-bold text-[#0f172a] dark:border-slate-800 dark:bg-slate-800 dark:text-white">
                <tr>
                  <th className="py-2.5 px-3">SL</th>
                  <th className="py-2.5 px-3">Job No</th>
                  <th className="py-2.5 px-3">Buyer</th>
                  <th className="py-2.5 px-3">Style / PO</th>
                  <th className="py-2.5 px-3 text-right">Order Qty</th>
                  <th className="py-2.5 px-3">Shipment Date</th>
                  <th className="py-2.5 px-3">Bottleneck</th>
                  <th className="py-2.5 px-3 text-center">Urgency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0] dark:divide-slate-800">
                {criticalJobs.map((c, idx) => (
                  <tr key={c.jobNo} className="hover:bg-red-50/30 dark:hover:bg-red-950/30">
                    <td className="py-2.5 px-3 text-[#64748b]">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{c.jobNo}</td>
                    <td className="py-2.5 px-3 font-semibold">{c.buyer}</td>
                    <td className="py-2.5 px-3">
                      {c.style} &bull; <span className="font-mono">{c.poNo}</span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold">{c.orderQty.toLocaleString()}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-[#dc2626]">{c.shipmentDate}</td>
                    <td className="py-2.5 px-3">{c.criticalReason}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className="rounded bg-red-100 px-2 py-0.5 text-[10px] font-bold text-[#dc2626]">
                        {c.urgency}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
