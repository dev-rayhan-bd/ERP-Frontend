import { prisma } from '@/lib/prisma';
import BuyersClient from './BuyersClient';

export const dynamic = 'force-dynamic';

export default async function BuyersPage() {
  const buyers = await prisma.buyer.findMany({
    include: {
      _count: { select: { styles: true, purchaseOrders: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return <BuyersClient initialBuyers={buyers} />;
}
