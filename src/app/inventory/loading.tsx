import { ErpPageLoader } from '@/components/ErpLoading';

export default function Loading() {
  return (
    <ErpPageLoader
      title="Loading Fabric & Trims Store"
      subtitle="Fetching grey/finished fabric lots, trims stock bins, and reorder levels..."
      variant="table"
    />
  );
}
