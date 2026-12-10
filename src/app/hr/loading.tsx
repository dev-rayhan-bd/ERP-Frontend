import { ErpPageLoader } from '@/components/ErpLoading';

export default function Loading() {
  return (
    <ErpPageLoader
      title="Loading HR & Workforce Control Center"
      subtitle="Aggregating active profiles, attendance punches, manpower gaps, and payroll..."
      variant="dashboard"
    />
  );
}
