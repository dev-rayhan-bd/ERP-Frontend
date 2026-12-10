'use client';

import React, { useEffect, useState } from 'react';
import FactoryStatusClient from '@/components/FactoryStatusClient';
import { ErpPageLoader } from '@/components/ErpLoading';
import { api } from '@/lib/api-client';

export default function FactoryStatusPage() {
  const [loading, setLoading] = useState(true);
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [linesCount, setLinesCount] = useState(0);
  const [sewingTargets, setSewingTargets] = useState<any[]>([]);
  const [finishingTargets, setFinishingTargets] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      api.get<any[]>('/merchandising/purchase-orders?limit=100').catch(() => ({ data: [] })),
      api.get<any[]>('/production/lines?limit=100').catch(() => ({ data: [] })),
      api.get<any[]>('/production/sewing-targets?limit=100').catch(() => ({ data: [] })),
      api.get<any[]>('/production/finishing-targets?limit=100').catch(() => ({ data: [] })),
    ])
      .then(([poRes, lineRes, sewRes, finRes]) => {
        setPurchaseOrders(poRes.data || []);
        setLinesCount((lineRes.data || []).length);
        setSewingTargets(sewRes.data || []);
        setFinishingTargets(finRes.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <ErpPageLoader
        variant="dashboard"
        title="Loading Factory Production Floor..."
        subtitle="Syncing cutting, sewing, finishing targets & hourly outputs"
      />
    );
  }

  const poRows = purchaseOrders.map((po) => ({
    id: po.id,
    poNo: po.poNo,
    buyerName: po.buyer?.name || '-',
    styleNo: po.style?.styleNo || '-',
    orderQty: Number(po.orderQty || 0),
    unitPrice: Number(po.unitPrice || 0),
    targetCm: Number(po.style?.targetCm || 0),
    smv: Number(po.style?.smv || 0),
  }));

  const sewingTarget = sewingTargets.reduce((s, t) => s + Number(t.totalDailyTarget || 0), 0);
  const sewingOperators = sewingTargets.reduce((s, t) => s + Number(t.operatorsCount || 0), 0);
  const sewingHelpers = sewingTargets.reduce((s, t) => s + Number(t.helpersCount || 0), 0);
  const sewingOutput = sewingTargets.reduce(
    (s, t) =>
      s + (t.hourlyOutputs || []).reduce((hs: number, h: any) => hs + Number(h.actualOutput || 0), 0),
    0
  );

  const finishingTarget = finishingTargets.reduce(
    (s, t) =>
      s + (t.allocations || []).reduce((as: number, a: any) => as + Number(a.dayTarget || 0), 0),
    0
  );
  const finishingPacked = finishingTargets.reduce(
    (s, t) =>
      s + (t.hourlyOutputs || []).reduce((hs: number, h: any) => hs + Number(h.actualPacked || 0), 0),
    0
  );

  return (
    <FactoryStatusClient
      purchaseOrders={poRows}
      linesCount={linesCount}
      finishingPacked={finishingPacked}
      finishingTarget={finishingTarget}
      sewingOutput={sewingOutput}
      sewingTarget={sewingTarget}
      sewingOperators={sewingOperators}
      sewingHelpers={sewingHelpers}
    />
  );
}
