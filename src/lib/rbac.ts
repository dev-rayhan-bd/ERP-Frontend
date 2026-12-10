// Role-Based Access Control (RBAC) System Configuration

export type AppRole = 'SUPERADMIN' | 'MERCHANDISER' | 'PLANNER' | 'PRODUCTION' | 'HR_ADMIN' | 'ACCOUNTANT';

export interface RoleDefinition {
  id: string;
  name: string;
  code: AppRole;
  description: string;
  color: string;
  allowedPaths: string[];
}

export const INITIAL_ROLES: RoleDefinition[] = [
  {
    id: 'role-superadmin',
    name: 'System Super Admin',
    code: 'SUPERADMIN',
    description: 'Unrestricted factory governance, security control, and role provisioning.',
    color: 'bg-red-500/10 text-red-600 border-red-200 dark:border-red-900',
    allowedPaths: ['*'], // All modules
  },
  {
    id: 'role-merchandiser',
    name: 'Production Merchandiser',
    code: 'MERCHANDISER',
    description: 'Style BOM, Buyer setup, PO entry & combine, pre-costing, store & commercial exports.',
    color: 'bg-blue-500/10 text-blue-600 border-blue-200 dark:border-blue-900',
    allowedPaths: [
      '/dashboard',
      '/merchandising/buyers',
      '/merchandising/buyer-brands',
      '/merchandising/buying-agents',
      '/merchandising/styles',
      '/merchandising/set-breakdown',
      '/merchandising/sizes',
      '/merchandising/seasons',
      '/merchandising/purchase-orders',
      '/merchandising/po-combine',
      '/merchandising/work-orders',
      '/merchandising/costing',
      '/inventory/fabric-store',
      '/inventory/trims-store',
      '/subcontract/embellishment',
      '/commercial/btb-lc',
      '/commercial/shipments',
      '/production/factory-status',
    ],
  },
  {
    id: 'role-planner',
    name: 'Planning & TNA Manager',
    code: 'PLANNER',
    description: 'Time & Action schedules, critical path tracking, store readiness & shipments.',
    color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:border-emerald-900',
    allowedPaths: [
      '/dashboard',
      '/planning/tna',
      '/planning/missing-dates',
      '/inventory/fabric-store',
      '/inventory/trims-store',
      '/quality/inspection',
      '/commercial/shipments',
      '/production/cutting-target',
      '/production/sewing-target',
      '/production/finishing-target',
      '/production/factory-status',
    ],
  },
  {
    id: 'role-production',
    name: 'Floor Production Admin',
    code: 'PRODUCTION',
    description: 'Cutting/sewing/finishing targets, hourly TV boards, QC DHU%, wash & machine maintenance.',
    color: 'bg-purple-500/10 text-purple-600 border-purple-200 dark:border-purple-900',
    allowedPaths: [
      '/dashboard',
      '/inventory/fabric-store',
      '/inventory/trims-store',
      '/quality/inspection',
      '/quality/rejections',
      '/subcontract/embellishment',
      '/compliance/machines',
      '/production/cutting-target',
      '/production/sewing-target',
      '/production/hourly-board',
      '/production/hourly-finishing-board',
      '/production/finishing-target',
      '/production/sewing-efficiency',
      '/production/factory-status',
      '/production/gmt-hrm',
    ],
  },
  {
    id: 'role-hr-admin',
    name: 'HR & Payroll Controller',
    code: 'HR_ADMIN',
    description: 'Manpower budgeting, biometrics, attendance, salary sheet, leave & buyer compliance audits.',
    color: 'bg-amber-500/10 text-amber-600 border-amber-200 dark:border-amber-900',
    allowedPaths: [
      '/dashboard',
      '/hr/overview',
      '/payroll/salary-sheet',
      '/payroll/manpower-budget',
      '/payroll/manpower-requisition',
      '/payroll/attendance-details',
      '/payroll/tour-entry',
      '/payroll/employees',
      '/payroll/bulk-upload',
      '/payroll/leave-application',
      '/payroll/leave-approval',
      '/payroll/master-config',
      '/payroll/reports',
      '/compliance/audits',
      '/settings/approval-groups',
    ],
  },
  {
    id: 'role-accountant',
    name: 'Finance & Accounts Manager',
    code: 'ACCOUNTANT',
    description: 'General ledger, vouchers, export L/C realization, BTB L/Cs, and payroll disbursement.',
    color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:border-emerald-900',
    allowedPaths: [
      '/dashboard',
      '/accounting/overview',
      '/accounting/vouchers',
      '/accounting/chart-of-accounts',
      '/accounting/receivables-payables',
      '/commercial/btb-lc',
      '/commercial/shipments',
      '/payroll/salary-sheet',
      '/merchandising/purchase-orders',
      '/merchandising/work-orders',
      '/merchandising/costing',
    ],
  },
];

export interface UserSession {
  username: string;
  name: string;
  role: AppRole;
  roleName: string;
  factory: string;
}

export const PRESET_USERS: Record<string, UserSession> = {
  SUPERADMIN: {
    username: 'SUPERADMIN',
    name: 'MD. NAIMUR RAHMAN',
    role: 'SUPERADMIN',
    roleName: 'System Super Admin',
    factory: 'Regards Fashion Ltd.',
  },
  REGARDSTECH: {
    username: 'REGARDSTECH',
    name: 'REGARDS TECH',
    role: 'MERCHANDISER',
    roleName: 'Production Merchandiser',
    factory: 'Regards Fashion Ltd.',
  },
  PLANNER: {
    username: 'PLANNER',
    name: 'KAMAL HOSSAIN',
    role: 'PLANNER',
    roleName: 'Planning & TNA Manager',
    factory: 'Regards Fashion Ltd.',
  },
  PRODUCTION: {
    username: 'PRODUCTION',
    name: 'RAFIQUL ISLAM',
    role: 'PRODUCTION',
    roleName: 'Floor Production Admin',
    factory: 'Regards Fashion Ltd.',
  },
  HRADMIN: {
    username: 'HRADMIN',
    name: 'TARIQUL HASAN',
    role: 'HR_ADMIN',
    roleName: 'HR & Payroll Controller',
    factory: 'Regards Fashion Ltd.',
  },
  ACCOUNTS: {
    username: 'ACCOUNTS',
    name: 'FARHANA RAHMAN',
    role: 'ACCOUNTANT',
    roleName: 'Finance & Accounts Manager',
    factory: 'Regards Fashion Ltd.',
  },
};

export function isPathAllowedForRole(path: string, roleCode: AppRole, customRoles?: RoleDefinition[]): boolean {
  if (roleCode === 'SUPERADMIN') return true;
  if (path === '/dashboard' || path === '/login' || path === '/settings/automations') return true;

  const roles = customRoles || INITIAL_ROLES;
  const role = roles.find((r) => r.code === roleCode);
  if (!role) return false;

  if (role.allowedPaths.includes('*')) return true;

  // Exact match or prefix match
  return role.allowedPaths.some((allowed) => path === allowed || path.startsWith(allowed + '/'));
}
