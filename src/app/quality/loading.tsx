import { ErpPageLoader } from '@/components/ErpLoading';

export default function Loading() {
  return (
    <ErpPageLoader
      title="Loading Quality Assurance & DHU Console"
      subtitle="Aggregating AQL inspection pass rates, line DHU%, and rejection logs..."
      variant="table"
    />
  );
}
