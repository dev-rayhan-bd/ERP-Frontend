'use client';

import React, { useEffect, useState } from 'react';
import AccountingOverviewClient, { AccountSummary, VoucherSummary } from './AccountingOverviewClient';
import { api } from '@/lib/api-client';
import { ErpPageLoader } from '@/components/ErpLoading';

interface AccountingOverviewResponse {
  accounts: AccountSummary[];
  recentVouchers: VoucherSummary[];
  totalOrderFobUsd: number;
  totalLcValueUsd: number;
  totalLcRealizedUsd: number;
  totalWoPayableUsd: number;
  monthlySalaryLiabilityBdt: number;
  paidPayrollTotalBdt: number;
}

export default function AccountingOverviewPage() {
  const [data, setData] = useState<AccountingOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<AccountingOverviewResponse>('/accounting/overview')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <ErpPageLoader
        title="Loading Accounting Control Center"
        subtitle="Calculating cash & bank ledger, export L/C realization, and factory P&L..."
        variant="dashboard"
      />
    );
  }

  return <AccountingOverviewClient {...data} />;
}
