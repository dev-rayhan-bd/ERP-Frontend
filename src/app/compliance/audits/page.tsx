'use client';

import React, { useEffect, useState } from 'react';
import { FileCheck, Plus, X, Loader2, Printer, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api, ApiClientError } from '@/lib/api-client';
import { downloadGarmentsExcel, printGarmentsReport, type GarmentsReportConfig } from '@/lib/erp-export';

interface AuditRow {
  id: string;
  auditCode: string;
  standardName: string;
  auditorBody: string;
  auditDate: string;
  expiryDate: string;
  scoreGrade: string;
  openCapCount: number;
  status: string;
  remarks: string | null;
}

export default function ComplianceAuditsPage() {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [auditCode, setAuditCode] = useState('');
  const [standardName, setStandardName] = useState('WRAP Platinum Certification');
  const [auditorBody, setAuditorBody] = useState('Intertek Testing Services');
  const [auditDate, setAuditDate] = useState('2026-10-15');
  const [expiryDate, setExpiryDate] = useState('2027-10-14');
  const [scoreGrade, setScoreGrade] = useState('Gold');
  const [openCapCount, setOpenCapCount] = useState(0);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    api
      .get<AuditRow[]>('/compliance/audits')
      .then((res) => setRows(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await api.post<AuditRow>('/compliance/audits', {
        auditCode,
        standardName,
        auditorBody,
        auditDate,
        expiryDate,
        scoreGrade,
        openCapCount: Number(openCapCount),
        status: Number(openCapCount) > 0 ? 'CAP In Progress' : 'Valid',
        remarks,
      });
      if (res.data) {
        setRows((prev) => [...prev, res.data]);
        setIsModalOpen(false);
        setAuditCode('');
        setRemarks('');
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to save audit.');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const res = await api.patch<AuditRow>(`/compliance/audits/${id}`, { status });
      if (res.data) setRows((prev) => prev.map((r) => (r.id === id ? res.data : r)));
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to update audit status.');
    }
  };

  const buildReport = (): GarmentsReportConfig => ({
    headerTag: 'BUYER COMPLIANCE',
    periodLabel: 'Social, Fire & Structural Compliance',
    subPeriodLabel: `Certifications: ${rows.length}`,
    bannerTitle: 'BUYER SOCIAL & SAFETY COMPLIANCE AUDIT MATRIX',
    alerts: [{ label: 'Open CAP Items', value: rows.reduce((s, r) => s + r.openCapCount, 0), tone: 'yellow' }],
    kpis: [
      { label: 'VALID CERTS:', value: rows.filter((r) => r.status === 'Valid').length, tone: 'green' },
      { label: 'CAP IN PROGRESS:', value: rows.filter((r) => r.status === 'CAP In Progress').length, tone: 'yellow' },
      { label: 'OPEN CAP ACTIONS:', value: rows.reduce((s, r) => s + r.openCapCount, 0), tone: 'cyan' },
    ],
    columns: [
      { header: 'CODE', align: 'center' },
      { header: 'STANDARD', align: 'left' },
      { header: 'AUDITOR', align: 'left' },
      { header: 'GRADE', align: 'center' },
      { header: 'EXPIRY DATE', align: 'center' },
      { header: 'OPEN CAP', align: 'right' },
      { header: 'STATUS', align: 'center' },
    ],
    rows: rows.map((r) => ({
      rowTone: r.status !== 'Valid' ? 'yellow' : 'normal',
      cellTones: { 6: r.status === 'Valid' ? 'green' : 'yellow' },
      cells: [r.auditCode, r.standardName, r.auditorBody, r.scoreGrade, new Date(r.expiryDate).toLocaleDateString('en-GB'), r.openCapCount, r.status],
    })),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Buyer Audit &amp; Safety Compliance</h1>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-[#0b63f6]" />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Track amfori BSCI, WRAP, RSC/Accord fire &amp; structural safety, SEDEX &amp; OEKO-TEX certification validity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MotionButton type="button" onClick={() => downloadGarmentsExcel(buildReport(), 'Compliance-Audits-Matrix')} className="inline-flex items-center gap-1.5 rounded-lg bg-[#00a854] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#008f47]">
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </MotionButton>
          <MotionButton type="button" onClick={() => printGarmentsReport(buildReport())} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-900">
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </MotionButton>
          <MotionButton onClick={() => { setErrorMsg(''); setIsModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0952cc]">
            <Plus className="h-4 w-4" />
            <span>Add Audit / Cert</span>
          </MotionButton>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead>
            <tr className="border-b border-slate-200 bg-[#d8e6f8] font-bold text-[#0f172a] dark:border-slate-800 dark:bg-slate-800 dark:text-white">
              <th className="py-2.5 px-3">Audit Code</th>
              <th className="py-2.5 px-3">Standard &amp; Body</th>
              <th className="py-2.5 px-3 text-center">Audit Date</th>
              <th className="py-2.5 px-3 text-center">Expiry Date</th>
              <th className="py-2.5 px-3 text-center">Score / Grade</th>
              <th className="py-2.5 px-3 text-right">Open CAP</th>
              <th className="py-2.5 px-3">Remarks</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r, idx) => (
              <MotionTableRow key={r.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono font-bold text-[#0b63f6]">{r.auditCode}</td>
                <td className="py-2.5 px-3">
                  <div className="font-semibold">{r.standardName}</div>
                  <div className="text-[10px] text-slate-400">{r.auditorBody}</div>
                </td>
                <td className="py-2.5 px-3 text-center font-mono">{new Date(r.auditDate).toLocaleDateString('en-GB')}</td>
                <td className="py-2.5 px-3 text-center font-mono font-semibold">{new Date(r.expiryDate).toLocaleDateString('en-GB')}</td>
                <td className="py-2.5 px-3 text-center font-bold">{r.scoreGrade}</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-600">{r.openCapCount}</td>
                <td className="py-2.5 px-3 max-w-xs truncate text-slate-500">{r.remarks || '-'}</td>
                <td className="py-2.5 px-3 text-center">
                  <select
                    value={r.status}
                    onChange={(e) => handleStatusChange(r.id, e.target.value)}
                    className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="Valid">Valid</option>
                    <option value="CAP In Progress">CAP In Progress</option>
                    <option value="Renewal Due">Renewal Due</option>
                  </select>
                </td>
              </MotionTableRow>
            ))}
          </tbody>
        </table>
      </MotionCard>

      <AnimatedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-md">
        <div className="w-full rounded-2xl border bg-white shadow-2xl overflow-hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <FileCheck className="h-4 w-4 text-[#0b63f6]" />
              <h3 className="text-sm font-bold">Add Compliance Audit Record</h3>
            </div>
            <MotionButton onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400"><X className="h-4 w-4" /></MotionButton>
          </div>
          <form onSubmit={handleAdd} className="p-5 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block font-bold mb-1">Audit Code</label><input type="text" placeholder="AUD-WRAP-2026" value={auditCode} onChange={(e) => setAuditCode(e.target.value)} className="w-full h-8 rounded border px-2.5 font-mono dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Grade / Score</label><input type="text" value={scoreGrade} onChange={(e) => setScoreGrade(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required /></div>
            </div>
            <div><label className="block font-bold mb-1">Standard Name</label><input type="text" value={standardName} onChange={(e) => setStandardName(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required /></div>
            <div><label className="block font-bold mb-1">Audit Body</label><input type="text" value={auditorBody} onChange={(e) => setAuditorBody(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" required /></div>
            <div className="grid grid-cols-3 gap-2">
              <div><label className="block font-bold mb-1">Audit Date</label><input type="date" value={auditDate} onChange={(e) => setAuditDate(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Expiry Date</label><input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} className="w-full h-8 rounded border px-2 dark:bg-slate-800" required /></div>
              <div><label className="block font-bold mb-1">Open CAPs</label><input type="number" min="0" value={openCapCount} onChange={(e) => setOpenCapCount(Number(e.target.value))} className="w-full h-8 rounded border px-2 dark:bg-slate-800" /></div>
            </div>
            <div><label className="block font-bold mb-1">Remarks</label><input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)} className="w-full h-8 rounded border px-2.5 dark:bg-slate-800" /></div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <MotionButton type="button" onClick={() => setIsModalOpen(false)} className="rounded-lg border px-4 py-2 font-semibold">Cancel</MotionButton>
              <MotionButton type="submit" className="rounded-lg bg-[#0b63f6] px-4 py-2 font-bold text-white">Save Record</MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>
    </div>
  );
}
