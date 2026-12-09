import { prisma } from '@/lib/prisma';
import StylesClient from './StylesClient';

export const dynamic = 'force-dynamic';

export default async function StylesPage() {
  const [styles, buyers] = await Promise.all([
    prisma.style.findMany({
      include: {
        buyer: true,
        fabricBoms: true,
        setBreakdowns: true,
        _count: { select: { purchaseOrders: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.buyer.findMany({
      orderBy: { name: 'asc' },
    }),
  ]);

  return <StylesClient initialStyles={styles} buyers={buyers} />;
}
