'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users,
  UserCheck,
  CalendarClock,
  FileCheck2,
  Banknote,
  ArrowUpRight,
  Building2,
  ClipboardList,
} from 'lucide-react';
import { MotionCard, StaggerGrid, StaggerItem } from '@/components/MotionPrimitives';

export default function HrOverviewClient({
  totalEmployees,
  activeEmployees,
  staffCount,
  workerCount,
  monthlyGross,
  presentCount,
  lateCount,
  absentCount,
  totalOtHours,
  pendingLeaves,
  totalBudget,
  totalExisting,
  pendingReqs,
  latestPayrollMonth,
  deptSummary,
}: {
  totalEmployees: number;
  activeEmployees: number;
  staffCount: number;
  workerCount: number;
  monthlyGross: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  totalOtHours: number;
  pendingLeaves: number;
  totalBudget: number;
  totalExisting: number;
  pendingReqs: number;
  latestPayrollMonth: string;
  deptSummary: Array<{ department: string; count: number; salary: number }>;
}) {
  const shortfall = Math.max(0, totalBudget - totalExisting);

  const hrWorkflows = [
    {
      title: 'Monthly Salary Sheet & Payslips',
      desc: 'Basic/HR/Medical/OT/Attendance Bonus calculation & Accounting disbursement',
      href: '/payroll/salary-sheet',
      badge: latestPayrollMonth !== 'None' ? `Latest: ${latestPayrollMonth}` : 'Generate',
    },
    {
      title: 'Employee Master & Service Book',
      desc: 'Staff & Worker profiles, RFID cards, NID, bank/bKash & salary structure',
      href: '/payroll/employees',
      badge: `${totalEmployees} Profiles`,
    },
    {
      title: 'Biometric Attendance & Overtime',
      desc: 'Daily in/out punch, late minutes, shift tracking & OT hour audit',
      href: '/payroll/attendance-details',
      badge: `${totalOtHours}h OT`,
    },
    {
      title: 'Leave Application & Multi-Tier Approval',
      desc: 'CL/SL/EL tracking and Level 2 -> Level 1 supervisor approval queue',
      href: '/payroll/leave-approval',
      badge: `${pendingLeaves} Pending`,
    },
    {
      title: 'Manpower Budget & Recruitment Requisitions',
      desc: 'Department headcount budget lock, line gaps & MD recruitment approval',
      href: '/payroll/manpower-budget',
      badge: `${shortfall} Gap`,
    },
    {
      title: 'Statutory Compliance (16 Forms & Warning Letters)',
      desc: 'Appointment letters, ID cards, nominee forms & 3-stage Lefty notices',
      href: '/payroll/reports',
      badge: '16 Forms',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              HR &amp; Workforce Control Center
            </h1>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              BGMEA &amp; Labor Law Ready
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            End-to-end garments HR lifecycle: manpower planning, recruitment, biometric attendance, leave, compliance &amp; payroll.
          </p>
        </div>

        <Link
          href="/payroll/salary-sheet"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0952cc] transition"
        >
          <Banknote className="h-4 w-4" />
          <span>Open Salary Sheet &amp; Payslips</span>
        </Link>
      </div>

      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StaggerItem className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Active Workforce</span>
            <Users className="h-4 w-4 text-[#0b63f6]" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            {activeEmployees} <span className="text-xs font-medium text-slate-400">/ {totalEmployees}</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Staff: {staffCount} | Workers: {workerCount}
          </div>
        </StaggerItem>

        <StaggerItem className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Attendance Snapshot</span>
            <UserCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-emerald-600">
            {presentCount} Present
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Late: {lateCount} | Absent: {absentCount} | OT: {totalOtHours}h
          </div>
        </StaggerItem>

        <StaggerItem className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Manpower Budget vs Gap</span>
            <ClipboardList className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            {totalExisting} <span className="text-xs font-medium text-slate-400">/ {totalBudget}</span>
          </div>
          <div className="mt-1 text-[11px] text-amber-600 font-semibold">
            Shortfall: {shortfall} | Pending Reqs: {pendingReqs}
          </div>
        </StaggerItem>

        <StaggerItem className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Monthly Gross Payroll</span>
            <CalendarClock className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            ৳{monthlyGross.toLocaleString()}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Pending Leaves: {pendingLeaves}
          </div>
        </StaggerItem>
      </StaggerGrid>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <MotionCard className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800">
            <Building2 className="h-4 w-4 text-[#0b63f6]" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Department Payroll Split</h2>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {deptSummary.map((d) => (
              <div key={d.department} className="flex items-center justify-between py-2.5">
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">{d.department}</div>
                  <div className="text-[10px] text-slate-400">{d.count} Employees</div>
                </div>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  ৳{d.salary.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </MotionCard>

        <MotionCard delay={0.08} className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800">
            <FileCheck2 className="h-4 w-4 text-[#0b63f6]" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">HR &amp; Payroll Operations</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {hrWorkflows.map((wf) => (
              <Link
                key={wf.href}
                href={wf.href}
                className="group rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 transition hover:border-[#0b63f6] hover:bg-blue-50/30 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    {wf.badge}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#0b63f6]" />
                </div>
                <div className="mt-2 text-xs font-bold text-slate-900 dark:text-white">{wf.title}</div>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{wf.desc}</p>
              </Link>
            ))}
          </div>
        </MotionCard>
      </div>
    </div>
  );
}
