'use client';

import React, { useEffect, useState } from 'react';
import HrOverviewClient from './HrOverviewClient';
import { api } from '@/lib/api-client';
import { ErpPageLoader } from '@/components/ErpLoading';

interface HrOverviewData {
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
}

export default function HrOverviewPage() {
  const [data, setData] = useState<HrOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<HrOverviewData>('/payroll/overview')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <ErpPageLoader
        title="Loading HR & Workforce Control Center"
        subtitle="Synchronizing workforce headcount, biometric attendance, and payroll liabilities..."
        variant="dashboard"
      />
    );
  }

  return <HrOverviewClient {...data} />;
}
