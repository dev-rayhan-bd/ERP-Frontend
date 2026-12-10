'use client';

import React, { useEffect, useState } from 'react';
import StylesClient from './StylesClient';
import { api } from '@/lib/api-client';

export default function StylesPage() {
  const [styles, setStyles] = useState<unknown[]>([]);
  const [buyers, setBuyers] = useState<unknown[]>([]);

  useEffect(() => {
    Promise.all([
      api.get<unknown[]>('/merchandising/styles?limit=100'),
      api.get<unknown[]>('/merchandising/buyers?limit=100'),
    ])
      .then(([sRes, bRes]) => {
        setStyles(sRes.data || []);
        setBuyers(bRes.data || []);
      })
      .catch(() => undefined);
  }, []);

  return <StylesClient initialStyles={styles} buyers={buyers} />;
}
