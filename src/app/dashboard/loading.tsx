import { ErpPageLoader } from '@/components/ErpLoading';

export default function DashboardLoading() {
  return (
    <ErpPageLoader
      variant="dashboard"
      title="Loading Management Dashboard..."
      subtitle="Aggregating capacity, confirmed POs, and FOB analytics"
    />
  );
}
