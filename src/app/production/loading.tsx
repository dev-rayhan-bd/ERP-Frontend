import { ErpPageLoader } from '@/components/ErpLoading';

export default function ProductionLoading() {
  return (
    <ErpPageLoader
      variant="dashboard"
      title="Loading Factory Production Floor..."
      subtitle="Syncing cutting, sewing, finishing targets & hourly outputs"
    />
  );
}
