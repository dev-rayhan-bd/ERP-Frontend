import { ErpPageLoader } from '@/components/ErpLoading';

export default function PlanningLoading() {
  return (
    <ErpPageLoader
      title="Loading Planning & TNA..."
      subtitle="Calculating critical path & shipment milestones"
    />
  );
}
