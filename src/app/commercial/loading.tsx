import { ErpPageLoader } from '@/components/ErpLoading';

export default function Loading() {
  return (
    <ErpPageLoader
      title="Loading Commercial & Export-Import"
      subtitle="Fetching Back-to-Back L/Cs, vessel bookings, and shipment schedules..."
      variant="table"
    />
  );
}
