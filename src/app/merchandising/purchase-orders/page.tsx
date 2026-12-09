import { prisma } from '@/lib/prisma';
import PurchaseOrdersClient from './PurchaseOrdersClient';

export const dynamic = 'force-dynamic';

export default async function PurchaseOrdersPage() {
  const [purchaseOrders, buyers, styles] = await Promise.all([
    prisma.purchaseOrder.findMany({
      include: {
        buyer: true,
        style: true,
        colorBreakdowns: true,
        workOrders: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.buyer.findMany({ orderBy: { name: 'asc' } }),
    prisma.style.findMany({ orderBy: { styleNo: 'asc' } }),
  ]);

  return (
    <PurchaseOrdersClient
      initialPos={purchaseOrders}
      buyers={buyers}
      styles={styles}
    />
  );
}
