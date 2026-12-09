'use client';

import React, { useState } from 'react';
import { Calendar, Plus, Clock, AlertTriangle, AlertCircle, CheckCircle2, ChevronRight, Filter } from 'lucide-react';

export default function TnaDashboardPage() {
  const [activeTab, setActiveTab] = useState<'job-list' | 'request-list' | 'critical-job'>('job-list');

  const tnaMilestones = [
    { name: 'Lab Dip Submission & Approval', planDate: '10-Nov-2026', actualDate: '12-Nov-2026', status: 'Completed', d2g: 0, dept: 'Lab & Dyeing' },
    { name: 'Fit Sample Approval', planDate: '15-Nov-2026', actualDate: '16-Nov-2026', status: 'Completed', d2g: 0, dept: 'Sample Room' },
    { name: 'Bulk Fabric In-House', planDate: '20-Nov-2026', actualDate: '22-Nov-2026', status: 'Completed', d2g: 0, dept: 'Textile Store' },
    { name: 'Accessories & Trims In-House', planDate: '22-Nov-2026', actualDate: '24-Nov-2026', status: 'Completed', d2g: 0, dept: 'Trims Store' },
    { name: 'Pre-Production (PP) Meeting', planDate: '24-Nov-2026', actualDate: '25-Nov-2026', status: 'Completed', d2g: 0, dept: 'Quality Assurance' },
    { name: 'Cutting Start Date', planDate: '25-Nov-2026', actualDate: '26-Nov-2026', status: 'Completed', d2g: 0, dept: 'Cutting Section' },
    { name: 'Sewing Commencement Date', planDate: '27-Nov-2026', actualDate: null, status: 'In Progress', d2g: 1, dept: 'Sewing Floor' },
    { name: 'Final Inspection Date (FRI)', planDate: '12-Dec-2026', actualDate: null, status: 'Pending', d2g: 15, dept: 'Buyer QA' },
    { name: 'Ex-Factory Shipment Date', planDate: '15-Dec-2026', actualDate: null, status: 'Pending', d2g: 18, dept: 'Commercial Export' },
  ];

  // TNA Change Request Queue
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
      pendingCount: 1,
    },
    {
      id: '2',
      jobNo: '26-NO-0004',
      buyer: 'NORDIC APPAREL GROUP',
      style: 'NK-8841-B',
      taskName: 'Trims Delay Waiver Request',
      requestedBy: 'Merchandiser (REGARDS TECH)',
      date: '25-Nov-2026',
      reason: 'Care label delayed at port clearance by 2 days',
      pendingCount: 2,
    },
  ];

  // Critical Bottleneck Job List
  const criticalJobs = [
    {
      jobNo: '26-NO-0004',
      buyer: 'NORDIC APPAREL GROUP',
      style: 'NK-8841-B',
      poNo: 'PO-2026-00488',
      orderQty: 18000,
      shipmentDate: '10-Dec-2026',
      criticalReason: 'Trims In-House milestone overdue by 2 days',
      d2g: 13,
      urgency: 'HIGH CRITICAL',
    },
    {
      jobNo: '26-GL-0007',
      buyer: 'GLOBAL RETAIL PARTNERS',
      style: 'GR-TEE-2026',
      poNo: 'PO-2026-00510',
      orderQty: 15000,
      shipmentDate: '20-Dec-2026',
      criticalReason: 'Lab dip revision 2 pending buyer color signoff',
      d2g: 23,
      urgency: 'MEDIUM ALERT',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Planning & TNA Critical Path Engine</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time critical milestone tracking, approval request queue, and high-risk factory job bottleneck monitor.
          </p>
        </div>

        {/* Tab Switcher: Job List, Request List, Critical Job */}
        <div className="flex rounded-lg border border-slate-200 bg-white p-1 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900 shadow-sm">
          <button
            onClick={() => setActiveTab('job-list')}
            className={`rounded-md px-3 py-1.5 transition ${
              activeTab === 'job-list' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            TNA Job Schedule
          </button>
          <button
            onClick={() => setActiveTab('request-list')}
            className={`rounded-md px-3 py-1.5 transition flex items-center gap-1.5 ${
              activeTab === 'request-list' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <span>Request List</span>
            <span className="rounded-full bg-amber-100 text-amber-800 px-1.5 py-0.2 text-[10px] font-bold">
              {pendingRequests.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('critical-job')}
            className={`rounded-md px-3 py-1.5 transition flex items-center gap-1.5 ${
              activeTab === 'critical-job' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <span>Critical Job Bottlenecks</span>
            <span className="rounded-full bg-red-100 text-red-800 px-1.5 py-0.2 text-[10px] font-bold">
              {criticalJobs.length}
            </span>
          </button>
        </div>
      </div>

      {/* Tab 1: Standard TNA Job Schedule */}
      {activeTab === 'job-list' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-slate-200 dark:border-slate-800 gap-2">
            <div>
              <span className="text-xs font-bold font-mono text-blue-600">PO-2026-00412 (Job: 26-AU-0001)</span>
              <span className="text-xs text-slate-500 ml-2">AURORA TEXTILES | Style: PU0481UOAY17 (25,000 Pcs)</span>
            </div>
            <span className="text-xs font-bold text-emerald-600">Ex-Factory Delivery: 15-Dec-2026</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 font-semibold text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-2.5 px-3">SL</th>
                  <th className="py-2.5 px-3">Milestone Task Name</th>
                  <th className="py-2.5 px-3">Owning Department</th>
                  <th className="py-2.5 px-3">Plan Date</th>
                  <th className="py-2.5 px-3">Actual Date</th>
                  <th className="py-2.5 px-3 text-center">Days to Go (D2G)</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {tnaMilestones.map((t, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">{t.name}</td>
                    <td className="py-2.5 px-3 text-slate-500">{t.dept}</td>
                    <td className="py-2.5 px-3 font-mono">{t.planDate}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-500">{t.actualDate || '-'}</td>
                    <td className="py-2.5 px-3 text-center font-bold">
                      {t.status === 'Completed' ? '-' : `${t.d2g} days`}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span
                        className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold ${
                          t.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : t.status === 'In Progress'
                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Change Request List */}
      {activeTab === 'request-list' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Inter-Departmental Milestone Change Requests</h3>
              <p className="text-xs text-slate-400">Pending planning schedule adjustments submitted by floor or merchandising teams.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                  <th className="py-2.5 px-3">SL</th>
                  <th className="py-2.5 px-3">Job Number</th>
                  <th className="py-2.5 px-3">Buyer Account</th>
                  <th className="py-2.5 px-3">Style Reference</th>
                  <th className="py-2.5 px-3">Requested Action</th>
                  <th className="py-2.5 px-3">Submitted By</th>
                  <th className="py-2.5 px-3">Reason / Floor Justification</th>
                  <th className="py-2.5 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingRequests.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-blue-600">{r.jobNo}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">{r.buyer}</td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{r.style}</td>
                    <td className="py-2.5 px-3 font-semibold text-amber-700 dark:text-amber-400">{r.taskName}</td>
                    <td className="py-2.5 px-3 text-slate-500">{r.requestedBy}</td>
                    <td className="py-2.5 px-3 text-slate-500 max-w-xs">{r.reason}</td>
                    <td className="py-2.5 px-3 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        <button className="rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow hover:bg-emerald-700">
                          Approve
                        </button>
                        <button className="rounded border border-red-300 px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50">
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

      {/* Tab 3: Critical Job Bottlenecks */}
      {activeTab === 'critical-job' && (
        <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/30 dark:bg-red-950/20 p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-red-200 dark:border-red-900/60">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <div>
                <h3 className="font-bold text-sm text-red-900 dark:text-red-200">Factory Critical Job Bottlenecks</h3>
                <p className="text-xs text-red-700/80 dark:text-red-300/70">
                  Orders with overdue milestones, high risk of late shipment air-freight penalties.
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs bg-white dark:bg-slate-900 rounded-lg overflow-hidden border border-red-200 dark:border-red-900/60">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                  <th className="py-2.5 px-3">SL</th>
                  <th className="py-2.5 px-3">Job No</th>
                  <th className="py-2.5 px-3">Buyer</th>
                  <th className="py-2.5 px-3">Style / PO</th>
                  <th className="py-2.5 px-3 text-right">Order Qty</th>
                  <th className="py-2.5 px-3">Shipment Date</th>
                  <th className="py-2.5 px-3">Milestone Bottleneck</th>
                  <th className="py-2.5 px-3 text-center">Urgency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {criticalJobs.map((c, idx) => (
                  <tr key={c.jobNo} className="hover:bg-red-50/30 dark:hover:bg-red-950/30">
                    <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-blue-600">{c.jobNo}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">{c.buyer}</td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                      {c.style} &bull; <span className="font-mono">{c.poNo}</span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold">{c.orderQty.toLocaleString()}</td>
                    <td className="py-2.5 px-3 font-mono text-red-600 font-bold">{c.shipmentDate}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-700 dark:text-slate-300">{c.criticalReason}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className="rounded bg-red-100 px-2 py-0.5 text-[10px] font-black text-red-700 dark:bg-red-900/60 dark:text-red-200">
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
