import { ErpPageLoader } from '@/components/ErpLoading';

export default function SettingsLoading() {
  return (
    <ErpPageLoader
      title="Loading Master Configuration..."
      subtitle="Syncing RBAC roles, approval groups & factory rules"
    />
  );
}
