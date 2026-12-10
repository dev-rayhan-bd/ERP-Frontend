import { ErpPageLoader } from '@/components/ErpLoading';

export default function Loading() {
  return (
    <ErpPageLoader
      title="Loading Accounting & General Ledger"
      subtitle="Synchronizing chart of accounts, vouchers, and export L/C balances..."
      variant="table"
    />
  );
}
