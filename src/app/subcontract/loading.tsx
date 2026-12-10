import { ErpPageLoader } from '@/components/ErpLoading';

export default function Loading() {
  return (
    <ErpPageLoader
      title="Loading Wash, Print & Subcontract"
      subtitle="Synchronizing outside embellishment challans, received pcs, and balances..."
      variant="table"
    />
  );
}
