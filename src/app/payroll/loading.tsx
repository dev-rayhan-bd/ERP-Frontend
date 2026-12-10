import { ErpPageLoader } from '@/components/ErpLoading';

export default function PayrollLoading() {
  return (
    <ErpPageLoader
      title="Loading HR & Payroll Module..."
      subtitle="Syncing employee directory, attendance, leaves & manpower budgets"
    />
  );
}
