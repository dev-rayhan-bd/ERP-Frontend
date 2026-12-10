import { ErpPageLoader } from '@/components/ErpLoading';

export default function MerchandisingLoading() {
  return (
    <ErpPageLoader
      title="Loading Merchandising Module..."
      subtitle="Syncing buyers, styles, BOMs, and purchase orders"
    />
  );
}
