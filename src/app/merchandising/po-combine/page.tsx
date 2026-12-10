'use client';

import React, { useEffect, useState } from 'react';
import PoCombineClient from './PoCombineClient';
import { api } from '@/lib/api-client';

export default function PoCombinePage() {
  const [pos, setPos] = useState<unknown[]>([]);

  useEffect(() => {
    api
      .get<unknown[]>('/merchandising/purchase-orders?limit=100')
      .then((res) => setPos(res.data || []))
      .catch(() => undefined);
  }, []);

  return <PoCombineClient initialPos={pos} />;
}
