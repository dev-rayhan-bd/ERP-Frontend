'use client';

import React, { useEffect, useState } from 'react';
import BuyersClient from './BuyersClient';
import { api } from '@/lib/api-client';

export default function BuyersPage() {
  const [buyers, setBuyers] = useState<unknown[]>([]);

  useEffect(() => {
    api
      .get<unknown[]>('/merchandising/buyers?limit=100')
      .then((res) => setBuyers(res.data || []))
      .catch(() => undefined);
  }, []);

  return <BuyersClient initialBuyers={buyers} />;
}
