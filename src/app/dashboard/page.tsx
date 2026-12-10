'use client';

import React, { useEffect, useState } from 'react';
import DashboardClient, { type PoSummary } from '@/components/DashboardClient';
import { ErpPageLoader } from '@/components/ErpLoading';
import { api } from '@/lib/api-client';

interface DashboardSummaryApi {
  kpis: {
    buyersCount: number;
    stylesCount: number;
    poCount: number;
    totalOrderQty: number;
    employeesCount: number;
    pendingLeavesCount: number;
    finishingTargetsCount: number;
  };
  recentPos: Array<{
    id: string;
    poNo: string;
    orderDate?: string;
    shipmentDate: string;
    orderQty: number;
    unitPrice: number;
    status: string;
    buyer?: { name: string; code: string };
    style?: { styleNo: string; productType: string; targetCm?: number; smv?: number };
  }>;
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummaryApi | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<DashboardSummaryApi>('/dashboard/summary')
      .then((res) => setSummary(res.data))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <ErpPageLoader
        variant="dashboard"
        title="Loading Management Dashboard..."
        subtitle="Aggregating capacity, confirmed POs, and FOB analytics"
      />
    );
  }

  const pos: PoSummary[] = (summary?.recentPos ?? []).map((po) => ({
    id: po.id,
    poNo: po.poNo,
    orderDate: po.orderDate || po.shipmentDate,
    shipmentDate: po.shipmentDate,
    orderQty: Number(po.orderQty || 0),
    unitPrice: Number(po.unitPrice || 0),
    status: po.status || 'Confirmed',
    buyerName: po.buyer?.name || '-',
    styleNo: po.style?.styleNo || '-',
    productType: po.style?.productType || 'Knit',
    targetCm: Number(po.style?.targetCm || 0),
    smv: Number(po.style?.smv || 0),
  }));

  return (
    <DashboardClient
      buyersCount={summary?.kpis.buyersCount ?? 0}
      stylesCount={summary?.kpis.stylesCount ?? 0}
      poCount={summary?.kpis.poCount ?? 0}
      pos={pos}
    />
  );
}
