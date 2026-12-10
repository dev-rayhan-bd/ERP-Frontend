'use client';

import React, { useEffect, useState } from 'react';
import PurchaseOrdersClient from './PurchaseOrdersClient';
import { api } from '@/lib/api-client';

export default function PurchaseOrdersPage() {
  const [purchaseOrders, setPurchaseOrders] = useState<unknown[]>([]);
  const [buyers, setBuyers] = useState<unknown[]>([]);
  const [styles, setStyles] = useState<unknown[]>([]);

  useEffect(() => {
    Promise.all([
      api.get<unknown[]>('/merchandising/purchase-orders?limit=100'),
      api.get<unknown[]>('/merchandising/buyers?limit=100'),
      api.get<unknown[]>('/merchandising/styles?limit=100'),
    ])
      .then(([poRes, bRes, sRes]) => {
        setPurchaseOrders(poRes.data || []);
        setBuyers(bRes.data || []);
        setStyles(sRes.data || []);
      })
      .catch(() => undefined);
  }, []);

  return (
    <PurchaseOrdersClient
      initialPos={purchaseOrders}
      buyers={buyers}
      styles={styles}
    />
  );
}
