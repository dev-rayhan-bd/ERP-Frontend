'use client';

import React, { useEffect, useState } from 'react';
import { Printer, FileSpreadsheet } from 'lucide-react';
import { api } from '@/lib/api-client';
import {
  downloadGarmentsExcel,
  printGarmentsReport,
  type GarmentsReportConfig,
} from '@/lib/erp-export';

interface HrReportStats {
  totalEmployees: number;
  totalAttendanceLogs: number;
  pendingLeaves: number;
  absentCount: number;
  lateCount: number;
}

export default function HrReportsPage() {
  const [activeReport, setActiveReport] = useState<'recruitment' | 'discipline' | 'attendance-summary'>('recruitment');
  const [reportStats, setReportStats] = useState<HrReportStats | null>(null);

  useEffect(() => {
    api
      .get<HrReportStats>('/payroll/reports')
      .then((res) => setReportStats(res.data))
      .catch(() => {});
  }, []);

  const recruitmentDocs = [
    { id: '1', title: 'Employee ID Card (4-in-1 Sheet)', category: 'Biometrics' },
    { id: '2', title: 'Employee ID Card (Staff Single Format)', category: 'Biometrics' },
    { id: '3', title: 'Formal Appointment Letter (Worker / Staff)', category: 'Statutory' },
    { id: '4', title: 'Job Application & Service Form', category: 'Statutory' },
    { id: '5', title: 'Job Description (JD) Acknowledgement', category: 'Compliance' },
    { id: '6', title: 'Interview Assessment Score Sheet', category: 'Recruitment' },
    { id: '7', title: 'Joining Letter & Declaration', category: 'Statutory' },
    { id: '8', title: 'Background Check Verification 1', category: 'Security' },
    { id: '9', title: 'Factory Rules & Discipline Commitment', category: 'Compliance' },
    { id: '10', title: 'Health, Safety & Fire Training Instruction', category: 'Safety' },
    { id: '11', title: 'Legal Nominee Nomination Form', category: 'Statutory' },
    { id: '12', title: 'Registered ID Card Master File', category: 'Biometrics' },
    { id: '13', title: 'Certified Age & Fitness Certificate', category: 'Medical' },
    { id: '14', title: 'Police Verification Form', category: 'Security' },
    { id: '15', title: 'Probationary Recruitment Appraisal Letter', category: 'HR' },
    { id: '16', title: 'Group Insurance Registration Document', category: 'Compliance' },
  ];

  const [selectedDocs, setSelectedDocs] = useState<string[]>(['1', '3', '4', '7', '11']);

  const toggleDoc = (id: string) => {
    if (selectedDocs.includes(id)) {
      setSelectedDocs(selectedDocs.filter((d) => d !== id));
    } else {
      setSelectedDocs([...selectedDocs, id]);
    }
  };

  const buildPacketConfig = (): GarmentsReportConfig => {
    const chosen = recruitmentDocs.filter((d) => selectedDocs.includes(d.id));
    return {
      headerTag: 'HR COMPLIANCE',
      periodLabel: 'Packet: 16 Statutory Forms',
      subPeriodLabel: `Selected: ${chosen.length} of 16`,
      bannerTitle: 'WORKER ONBOARDING & RECRUITMENT COMPLIANCE DOSSIER',
      alerts: [
        { label: 'Selected Forms Ready', value: chosen.length, tone: 'green' },
      ],
      kpis: [
        { label: 'TOTAL STATUTORY FORMS:', value: 16, tone: 'cyan' },
        { label: 'Selected for Print', value: chosen.length, tone: 'green' },
        ...(reportStats
          ? [
              { label: 'Active Employees:', value: reportStats.totalEmployees, tone: 'cyan' as const },
              { label: 'Pending Leaves:', value: reportStats.pendingLeaves, tone: 'yellow' as const },
            ]
          : []),
      ],
      columns: [
        { header: 'FORM NO', align: 'center' },
        { header: 'DOCUMENT TITLE', align: 'left' },
        { header: 'CATEGORY', align: 'center' },
        { header: 'COMPLIANCE STANDARD', align: 'left' },
        { header: 'STATUS', align: 'center' },
      ],
      rows: recruitmentDocs.map((d) => {
        const isSel = selectedDocs.includes(d.id);
        return {
          rowTone: isSel ? 'normal' : 'yellow',
          cellTones: { 4: isSel ? 'green' : 'yellow' },
          cells: [
            `FORM-${d.id.padStart(2, '0')}`,
            d.title,
            d.category,
            'Bangladesh Labor Act / Buyer Audit',
            isSel ? 'INCLUDED' : 'SKIPPED',
          ],
        };
      }),
    };
  };

  const printWarningLetter = (
    stage: '1st Warning Letter' | '2nd Warning Notice' | '3rd Notice & Lefty Termination',
    days: number,
    note: string
  ) => {
    printGarmentsReport({
      orientation: 'portrait',
      headerTag: 'LABOR LAW NOTICE',
      periodLabel: `Stage: ${stage}`,
      subPeriodLabel: `Absence Days: ${days}+`,
      bannerTitle: `DISCIPLINARY ABSENCE NOTICE — ${stage.toUpperCase()}`,
      alerts: [
        {
          label: 'Compliance Classification',
          value: 'STATUTORY',
          tone: stage.startsWith('3rd') ? 'red' : 'yellow',
        },
      ],
      kpis: [
        { label: 'NOTICE STAGE:', value: stage, tone: stage.startsWith('3rd') ? 'red' : 'orange' },
        { label: 'Statutory Reply Window', value: '10 Days', tone: 'cyan' },
      ],
      columns: [
        { header: 'SECTION', align: 'center' },
        { header: 'STATUTORY REQUIREMENT', align: 'left' },
        { header: 'DETAILS / ACTION REQUIRED', align: 'left' },
        { header: 'STATUS', align: 'center' },
      ],
      rows: [
        { cells: ['01', 'Employee Code & Name', 'Selected Absentee Worker (Fill/Assign at Dispatch)', 'REQUIRED'] },
        {
          cells: ['02', 'Continuous Unexcused Absence', `${days} consecutive working days without prior leave`, 'FLAGGED'],
          rowTone: 'yellow',
        },
        {
          cells: ['03', 'Notice Directive', note, 'ISSUED'],
          cellTones: { 3: stage.startsWith('3rd') ? 'red' : 'green' },
        },
      ],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">HR &amp; Payroll Compliance Reports</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Statutory factory compliance: 16-document recruitment packet, 3-stage disciplinary warning letters, and daily OT summaries.
          </p>
        </div>

        <div className="flex rounded-lg border border-slate-200 bg-white p-1 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900 shadow-sm">
          <button
            onClick={() => setActiveReport('recruitment')}
            className={`rounded-md px-3 py-1.5 transition ${
              activeReport === 'recruitment' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            16-Form Recruitment Packet
          </button>
          <button
            onClick={() => setActiveReport('discipline')}
            className={`rounded-md px-3 py-1.5 transition ${
              activeReport === 'discipline' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Disciplinary &amp; Lefty Letters
          </button>
        </div>
      </div>

      {activeReport === 'recruitment' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-3 gap-2">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Worker Onboarding &amp; Recruitment Document Packet (16 Forms)
              </h3>
              <p className="text-xs text-slate-400">
                Check desired statutory forms to generate in a single multi-page PDF/print dossier.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => downloadGarmentsExcel(buildPacketConfig(), 'HR-Compliance-16-Forms')}
                className="flex items-center space-x-1.5 rounded-lg bg-[#00a854] px-3.5 py-1.5 text-xs font-bold text-white shadow hover:bg-[#008f47]"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>Excel</span>
              </button>
              <button
                onClick={() => printGarmentsReport(buildPacketConfig())}
                className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow hover:bg-blue-700"
              >
                <Printer className="h-4 w-4" />
                <span>Generate Packet ({selectedDocs.length} Selected)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {recruitmentDocs.map((doc) => {
              const isChecked = selectedDocs.includes(doc.id);
              return (
                <div
                  key={doc.id}
                  onClick={() => toggleDoc(doc.id)}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 text-xs transition ${
                    isChecked
                      ? 'border-blue-500 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-950/20'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600"
                    />
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{doc.title}</span>
                      <div className="text-[10px] text-slate-400">{doc.category}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeReport === 'discipline' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="border-b pb-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              3-Stage Statutory Warning &amp; Lefty Letters (Labor Law Compliance)
            </h3>
            <p className="text-xs text-slate-400">
              Generate standardized legal letters for unexcused absenteeism exceeding 10 consecutive days.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-2 dark:border-amber-900/60 dark:bg-amber-950/20">
              <span className="font-black text-amber-800 dark:text-amber-300">1st Warning Letter</span>
              <p className="text-slate-600 dark:text-slate-300">
                Dispatched after 10 consecutive days of unexcused absence. Requests worker to report within 10 days.
              </p>
              <button
                type="button"
                onClick={() =>
                  printWarningLetter(
                    '1st Warning Letter',
                    10,
                    'Dispatched after 10 consecutive days of unexcused absence. Worker must report within 10 days.'
                  )
                }
                className="rounded bg-amber-600 text-white font-bold px-3 py-1 text-xs hover:bg-amber-700"
              >
                Print Letter 1
              </button>
            </div>
            <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-4 space-y-2 dark:border-orange-900/60 dark:bg-orange-950/20">
              <span className="font-black text-orange-800 dark:text-orange-300">2nd Warning Notice</span>
              <p className="text-slate-600 dark:text-slate-300">
                Dispatched after failure to respond to Letter 1. Informs inquiry committee appointment.
              </p>
              <button
                type="button"
                onClick={() =>
                  printWarningLetter(
                    '2nd Warning Notice',
                    20,
                    'Failure to respond to Letter 1. Inquiry committee appointed; final opportunity to appear.'
                  )
                }
                className="rounded bg-orange-600 text-white font-bold px-3 py-1 text-xs hover:bg-orange-700"
              >
                Print Letter 2
              </button>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50/50 p-4 space-y-2 dark:border-red-900/60 dark:bg-red-950/20">
              <span className="font-black text-red-800 dark:text-red-300">3rd Notice &amp; Lefty Termination</span>
              <p className="text-slate-600 dark:text-slate-300">
                Final registered notice sent via registered post. Formally registers employee under Lefty status.
              </p>
              <button
                type="button"
                onClick={() =>
                  printWarningLetter(
                    '3rd Notice & Lefty Termination',
                    30,
                    'Final registered post notice. Formally registers worker under Lefty termination under Labor Law.'
                  )
                }
                className="rounded bg-red-600 text-white font-bold px-3 py-1 text-xs hover:bg-red-700"
              >
                Print Letter 3
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
