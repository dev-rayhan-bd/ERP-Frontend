'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldPlus,
  Lock,
  CheckCircle2,
  XCircle,
  Users,
  Eye,
  Plus,
  Trash2,
  Sliders,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { RoleDefinition } from '@/lib/rbac';
import { api } from '@/lib/api-client';
import { motion, AnimatePresence } from 'framer-motion';
import { MotionButton, MotionCard, AnimatedModal } from '@/components/MotionPrimitives';

interface DbRole extends RoleDefinition {
  isSystem?: boolean;
}

interface UserAccount {
  id: string;
  username: string;
  email: string;
  name: string;
  role: string;
  roleName?: string;
  factory: string;
  isActive: boolean;
  lastLoginAt?: string | null;
}

interface ModuleConfig {
  id: string;
  name: string;
  group: string;
  path: string;
  description: string;
}

const SYSTEM_MODULES: ModuleConfig[] = [
  { id: 'dashboard', name: 'Management Dashboard', group: 'Management', path: '/dashboard', description: 'Executive KPIs, capacity & FOB analytics' },
  { id: 'buyers', name: 'Buyer Master Setup', group: 'Merchandising', path: '/merchandising/buyers', description: 'Buyer accounts, commission terms, brands' },
  { id: 'buyer-brands', name: 'Buyer Brands', group: 'Merchandising', path: '/merchandising/buyer-brands', description: 'Sub-brands and label hierarchy per buyer' },
  { id: 'buying-agents', name: 'Buying Agents', group: 'Merchandising', path: '/merchandising/buying-agents', description: 'Commission agents and sourcing offices' },
  { id: 'seasons', name: 'Seasons Master', group: 'Merchandising', path: '/merchandising/seasons', description: 'SS/AW buyer seasonal calendars' },
  { id: 'sizes', name: 'Size Library', group: 'Merchandising', path: '/merchandising/sizes', description: 'Buyer-wise garment size scales' },
  { id: 'styles', name: 'Style Master & BOM', group: 'Merchandising', path: '/merchandising/styles', description: 'Garment specs, fabric BOM, trim consumption' },
  { id: 'breakdown', name: 'Set Breakdown', group: 'Merchandising', path: '/merchandising/set-breakdown', description: 'Pack ratio, item components, carton packs' },
  { id: 'pos', name: 'Purchase Order Entry', group: 'Merchandising', path: '/merchandising/purchase-orders', description: 'Order booking, PO pricing, delivery deadlines' },
  { id: 'combine', name: 'PO Combine (Job PO)', group: 'Merchandising', path: '/merchandising/po-combine', description: 'Batching multi-color POs into single knitting batch' },
  { id: 'workorders', name: 'Work Orders (8 Types)', group: 'Merchandising', path: '/merchandising/work-orders', description: 'Yarn, Knitting, Dyeing, Printing, Washing orders' },
  { id: 'costing', name: 'Pre-Costing & Margins', group: 'Merchandising', path: '/merchandising/costing', description: 'Confidential fabric cost, CM calculation, net profit' },

  { id: 'cutting', name: 'Daily Cutting Target', group: 'Production', path: '/production/cutting-target', description: 'Spreading table allocation, cut target vs actual' },
  { id: 'sewing', name: 'Daily Sewing Target', group: 'Production', path: '/production/sewing-target', description: 'Line allocation, operator targets, SMV balance' },
  { id: 'hourly', name: 'Hourly TV Display Board', group: 'Production', path: '/production/hourly-board', description: 'Real-time floor monitor for factory floor screens' },
  { id: 'hourly-finishing', name: 'Hourly Finishing TV Board', group: 'Production', path: '/production/hourly-finishing-board', description: 'Real-time finishing & packing floor display' },
  { id: 'finishing', name: 'Finishing & Packing', group: 'Production', path: '/production/finishing-target', description: 'Ironing, folding, polying, carton packaging' },
  { id: 'efficiency', name: 'Sewing Efficiency Report', group: 'Production', path: '/production/sewing-efficiency', description: 'DHU percentage, line efficiency tracking' },
  { id: 'pipelinestatus', name: 'Factory Pipeline Status', group: 'Production', path: '/production/factory-status', description: 'Complete 7-stage WIP monitoring overview' },
  { id: 'gmt-hrm', name: 'GMT Production HRM Bridge', group: 'Production', path: '/production/gmt-hrm', description: 'Floor operator & line assignment roster' },

  { id: 'tna', name: 'TNA Job Schedule', group: 'Planning', path: '/planning/tna', description: 'Time & Action milestones, lead time management' },
  { id: 'missing', name: 'Missing Actual Dates', group: 'Planning', path: '/planning/missing-dates', description: 'Critical bottlenecks and overdue floor events' },

  { id: 'serial', name: 'Job Serial Format', group: 'Settings', path: '/settings/job-serial-format', description: 'Custom PO numbering patterns and year prefixes' },
  { id: 'limits', name: 'Cutting Limit Set', group: 'Settings', path: '/settings/cutting-limit', description: 'Factory excess cutting allowance formulas' },
  { id: 'parts', name: 'Garment Anatomical Parts', group: 'Settings', path: '/settings/garment-parts', description: '11 factory body & trim anatomical panels' },
  { id: 'roles', name: 'Roles & Security Matrix', group: 'Settings', path: '/settings/roles', description: 'Super Admin permission provisioning' },
  { id: 'approval-groups', name: 'Approval Workflow Groups', group: 'Settings', path: '/settings/approval-groups', description: 'Multi-level document signoff hierarchies' },
  { id: 'automations', name: 'AI Automation & Audit', group: 'Settings', path: '/settings/automations', description: 'Watchdog scan alerts & audit trail' },

  { id: 'fabric-store', name: 'Fabric & Yarn Inventory', group: 'Fabric & Store', path: '/inventory/fabric-store', description: 'Grey & finished fabric lots, GSM & rack stock' },
  { id: 'trims-store', name: 'Trims & Accessories Store', group: 'Fabric & Store', path: '/inventory/trims-store', description: 'Thread, labels, buttons & export carton ledger' },

  { id: 'qc-inspect', name: 'Inline & Endline DHU Inspection', group: 'Quality', path: '/quality/inspection', description: 'AQL 2.5 inspections & line DHU% monitoring' },
  { id: 'qc-reject', name: 'Defect & Rejection Ledger', group: 'Quality', path: '/quality/rejections', description: 'Cutting, sewing & finishing rejections by PO' },

  { id: 'sub-wash', name: 'Wash, Print & Embroidery', group: 'Subcontract', path: '/subcontract/embellishment', description: 'Outside vendor challans & return balance tracking' },

  { id: 'comm-btb', name: 'Back-to-Back (BTB) L/C', group: 'Commercial', path: '/commercial/btb-lc', description: 'Supplier import BTB L/Cs & bank maturity' },
  { id: 'comm-ship', name: 'Shipment & Packing Tracker', group: 'Commercial', path: '/commercial/shipments', description: 'Ex-factory vessel bookings, cartons & FOB manifest' },

  { id: 'acc-overview', name: 'Accounting Control Center', group: 'Accounting', path: '/accounting/overview', description: 'Cash & bank balance, L/C receivable & P&L ledger' },
  { id: 'acc-vouchers', name: 'Voucher & Expense Ledger', group: 'Accounting', path: '/accounting/vouchers', description: 'Payment, Receipt, Journal & Contra vouchers' },
  { id: 'acc-coa', name: 'Chart of Accounts & Trial Balance', group: 'Accounting', path: '/accounting/chart-of-accounts', description: 'General ledger heads & opening/closing balances' },
  { id: 'acc-lc', name: 'Export L/C & Receivables', group: 'Accounting', path: '/accounting/receivables-payables', description: 'Master L/C bank realization & auto Receipt Voucher' },

  { id: 'hr-overview', name: 'HR Control Center', group: 'HR & Payroll', path: '/hr/overview', description: 'Workforce headcount, attendance & manpower gaps' },
  { id: 'hr-salary', name: 'Monthly Salary Sheet & Payslips', group: 'HR & Payroll', path: '/payroll/salary-sheet', description: 'BD Labor Law wage breakdown, 2x OT & voucher disbursement' },
  { id: 'hr-budget', name: 'Manpower Lock Budget', group: 'HR & Payroll', path: '/payroll/manpower-budget', description: 'Department & line manpower budget caps' },
  { id: 'hr-req', name: 'Manpower Requisition', group: 'HR & Payroll', path: '/payroll/manpower-requisition', description: 'Worker & staff recruitment requisitions' },
  { id: 'hr-attendance', name: 'Attendance Details & Bulk Import', group: 'HR & Payroll', path: '/payroll/attendance-details', description: 'Daily biometric timecard & Excel/CSV bulk import' },
  { id: 'hr-tour', name: 'Manual Attendance & Tour', group: 'HR & Payroll', path: '/payroll/tour-entry', description: 'Outside duty & movement slip entries' },
  { id: 'hr-employees', name: 'Employee Information Entry', group: 'HR & Payroll', path: '/payroll/employees', description: 'Employee master directory & salary profiles' },
  { id: 'hr-media', name: 'Bulk Biometric & Image Upload', group: 'HR & Payroll', path: '/payroll/bulk-upload', description: 'Batch employee photo, nominee & biometric vault' },
  { id: 'hr-leave-app', name: 'Leave Application', group: 'HR & Payroll', path: '/payroll/leave-application', description: 'CL, SL & Earned Leave request submission' },
  { id: 'hr-leave-approve', name: 'Leave Approval Console', group: 'HR & Payroll', path: '/payroll/leave-approval', description: 'Multi-level HR leave approval workflow' },
  { id: 'hr-masters', name: 'HR Reference Masters', group: 'HR & Payroll', path: '/payroll/master-config', description: 'Factory shifts, EL formulas, bonus & bank mapping' },
  { id: 'hr-reports', name: 'HR & Recruitment Reports', group: 'HR & Payroll', path: '/payroll/reports', description: 'Onboarding packet, warning letters & HR analytics' },

  { id: 'comp-machines', name: 'Machine Maintenance Registry', group: 'Compliance', path: '/compliance/machines', description: 'Floor sewing/cutting machine preventive maintenance' },
  { id: 'comp-audits', name: 'Buyer Audit & Safety Compliance', group: 'Compliance', path: '/compliance/audits', description: 'BSCI, WRAP, RSC & fire/structural safety audits' },
];

export default function RolesManagementPage() {
  const [activeTab, setActiveTab] = useState<'roles' | 'users'>('roles');
  const [roles, setRoles] = useState<DbRole[]>([]);
  const [selectedRole, setSelectedRole] = useState<DbRole | null>(null);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [isNewRoleModalOpen, setIsNewRoleModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleCode, setNewRoleCode] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [users, setUsers] = useState<UserAccount[]>([]);
  const [isNewUserModalOpen, setIsNewUserModalOpen] = useState(false);
  const [userName, setUserName] = useState('');
  const [userUsername, setUserUsername] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [userRoleCode, setUserRoleCode] = useState('');
  const [userFactory, setUserFactory] = useState('Regards Fashion Ltd.');
  const [userError, setUserError] = useState('');
  const [userSubmitting, setUserSubmitting] = useState(false);

  const fetchUsers = () => {
    api
      .get<UserAccount[]>('/auth/users?limit=100')
      .then((res) => setUsers(res.data || []))
      .catch(() => {});
  };

  // Load ONLY real dynamic roles from backend database
  useEffect(() => {
    setRolesLoading(true);
    api
      .get<Array<{
        id: string;
        code: string;
        name: string;
        description?: string;
        color?: string;
        isSystem?: boolean;
        permissions?: Array<{ routePath: string; canRead: boolean }>;
      }>>('/settings/roles?limit=50')
      .then((res) => {
        const mapped: DbRole[] = (res.data || []).map((r) => ({
          id: r.id,
          name: r.name,
          code: r.code as RoleDefinition['code'],
          description: r.description || '',
          color: r.color || 'bg-indigo-500/10 text-indigo-600 border-indigo-200 dark:border-indigo-900',
          isSystem: Boolean(r.isSystem),
          allowedPaths:
            r.code === 'SUPERADMIN'
              ? ['*']
              : (r.permissions || []).filter((p) => p.canRead).map((p) => p.routePath),
        }));
        setRoles(mapped);
        if (mapped.length > 0) {
          setSelectedRole(mapped[0]);
          setUserRoleCode((prev) => prev || mapped[0].code);
        }
        localStorage.setItem('rg_custom_roles', JSON.stringify(mapped));
      })
      .catch(() => {})
      .finally(() => setRolesLoading(false));

    fetchUsers();
  }, []);

  const buildPermissionsPayload = (paths: string[]) =>
    paths.map((routePath) => {
      const mod = SYSTEM_MODULES.find((m) => m.path === routePath);
      return {
        moduleGroup: mod?.group || 'General',
        moduleName: mod?.name || routePath,
        routePath,
        canRead: true,
        canCreate: true,
        canUpdate: true,
        canDelete: false,
        canApprove: false,
      };
    });

  const handleTogglePath = async (path: string) => {
    if (!selectedRole || selectedRole.code === 'SUPERADMIN') return; // Cannot alter Super Admin

    const currentPaths = selectedRole.allowedPaths;
    const nextPaths = currentPaths.includes(path)
      ? currentPaths.filter((p) => p !== path)
      : [...currentPaths, path];

    const updatedRole = { ...selectedRole, allowedPaths: nextPaths };
    const updatedRoles = roles.map((r) => (r.id === selectedRole.id ? updatedRole : r));

    setRoles(updatedRoles);
    setSelectedRole(updatedRole);
    localStorage.setItem('rg_custom_roles', JSON.stringify(updatedRoles));
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);

    if (!selectedRole.id.startsWith('role-')) {
      await api
        .patch(`/settings/roles/${selectedRole.id}`, {
          permissions: buildPermissionsPayload(nextPaths),
        })
        .catch(() => undefined);
    }
  };

  const handleCreateNewRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim() || !newRoleCode.trim()) return;

    const formattedCode = newRoleCode.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '');
    const tempId = `role-${Date.now()}`;
    const newRole: RoleDefinition = {
      id: tempId,
      name: newRoleName.trim(),
      code: formattedCode as RoleDefinition['code'],
      description: newRoleDesc.trim() || 'Custom factory operational role.',
      color: 'bg-indigo-500/10 text-indigo-600 border-indigo-200 dark:border-indigo-900',
      allowedPaths: [],
    };

    const nextRoles = [...roles, newRole];
    setRoles(nextRoles);
    setSelectedRole(newRole);
    localStorage.setItem('rg_custom_roles', JSON.stringify(nextRoles));

    setNewRoleName('');
    setNewRoleCode('');
    setNewRoleDesc('');
    setIsNewRoleModalOpen(false);

    try {
      const res = await api.post<{ id: string }>('/settings/roles', {
        code: formattedCode,
        name: newRole.name,
        description: newRole.description,
        color: newRole.color,
        permissions: [],
      });
      if (res.data?.id) {
        const persisted = { ...newRole, id: res.data.id };
        setRoles((prev) => prev.map((r) => (r.id === tempId ? persisted : r)));
        setSelectedRole(persisted);
      }
    } catch {}
  };

  const handleDeleteRole = async (role: DbRole) => {
    if (role.isSystem || role.code === 'SUPERADMIN') {
      alert('System Super Admin role cannot be deleted.');
      return;
    }
    const nextRoles = roles.filter((r) => r.id !== role.id);
    setRoles(nextRoles);
    if (selectedRole?.id === role.id) {
      setSelectedRole(nextRoles[0] || null);
    }
    localStorage.setItem('rg_custom_roles', JSON.stringify(nextRoles));
    if (!role.id.startsWith('role-')) {
      await api.delete(`/settings/roles/${role.id}`).catch(() => undefined);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserError('');
    setUserSubmitting(true);
    try {
      await api.post('/auth/users', {
        name: userName.trim(),
        username: userUsername.trim().toUpperCase(),
        email: userEmail.trim().toLowerCase(),
        password: userPassword,
        role: userRoleCode,
        factory: userFactory,
      });
      setIsNewUserModalOpen(false);
      setUserName('');
      setUserUsername('');
      setUserEmail('');
      setUserPassword('');
      fetchUsers();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (err) {
      setUserError(err instanceof Error ? err.message : 'Failed to create user account');
    } finally {
      setUserSubmitting(false);
    }
  };

  const handleUpdateUserRole = async (userId: string, nextRole: string) => {
    await api.patch(`/auth/users/${userId}`, { role: nextRole }).catch(() => undefined);
    fetchUsers();
  };

  const handleToggleUserActive = async (u: UserAccount) => {
    await api.patch(`/auth/users/${u.id}`, { isActive: !u.isActive }).catch(() => undefined);
    fetchUsers();
  };

  const handleDeleteUser = async (userId: string) => {
    await api.delete(`/auth/users/${userId}`).catch(() => undefined);
    fetchUsers();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Security & Role-Based Access Control</h1>
            <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700 dark:bg-red-950/60 dark:text-red-400">
              Super Admin Only
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Define system roles, provision granular module access, and control factory data governance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <AnimatePresence>
          {saveSuccess && (
            <motion.span
              initial={{ opacity: 0, y: -4, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.95 }}
              className="flex items-center space-x-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded dark:bg-emerald-950/50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Synchronized</span>
            </motion.span>
          )}
          </AnimatePresence>
          <div className="flex rounded-lg border border-slate-200 bg-white p-1 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setActiveTab('roles')}
              className={`rounded-md px-3 py-1 transition ${
                activeTab === 'roles' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Roles & Permissions ({roles.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={`rounded-md px-3 py-1 transition ${
                activeTab === 'users' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              User Login Accounts ({users.length})
            </button>
          </div>
          <MotionButton
            onClick={() => {
              if (!userRoleCode && roles.length > 0) setUserRoleCode(roles[0].code);
              setIsNewUserModalOpen(true);
            }}
            className="flex items-center space-x-1.5 rounded-lg border border-blue-600 bg-white px-3 py-2 text-xs font-semibold text-blue-600 shadow-sm hover:bg-blue-50 transition dark:bg-slate-900"
          >
            <Users className="h-4 w-4" />
            <span>Create User Login</span>
          </MotionButton>
          <MotionButton
            onClick={() => setIsNewRoleModalOpen(true)}
            className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Create New Role</span>
          </MotionButton>
        </div>
      </div>

      {activeTab === 'users' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                System Login Accounts & Role Assignments
              </h3>
              <p className="text-xs text-slate-500">
                Create email/password login accounts and assign any created role (e.g. HR, Merchandiser, QC).
              </p>
            </div>
          </div>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <th className="py-2.5 px-3">Name</th>
                <th className="py-2.5 px-3">Username</th>
                <th className="py-2.5 px-3">Email (Login ID)</th>
                <th className="py-2.5 px-3">Assigned Role</th>
                <th className="py-2.5 px-3">Factory</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white">{u.name}</td>
                  <td className="py-2.5 px-3 font-mono text-blue-600">{u.username}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-300">{u.email}</td>
                  <td className="py-2.5 px-3">
                    {u.role === 'SUPERADMIN' ? (
                      <span className="rounded bg-red-100 px-2 py-0.5 font-mono text-[10px] font-bold text-red-700">
                        SUPERADMIN
                      </span>
                    ) : (
                      <select
                        value={u.role}
                        onChange={(e) => handleUpdateUserRole(u.id, e.target.value)}
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono dark:border-slate-700 dark:bg-slate-800"
                      >
                        {roles.map((r) => (
                          <option key={r.id} value={r.code}>
                            {r.code} ({r.name})
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">{u.factory}</td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      type="button"
                      disabled={u.role === 'SUPERADMIN'}
                      onClick={() => handleToggleUserActive(u)}
                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                        u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    {u.role !== 'SUPERADMIN' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u.id)}
                        className="text-slate-400 hover:text-red-600 p-1"
                        title="Delete User"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Main Grid: Left Roles List / Right Permission Matrix */}
      {activeTab === 'roles' && (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Role Selection */}
        <div className="lg:col-span-4 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Factory System Roles ({roles.length})
          </h2>

          <div className="space-y-2">
            {rolesLoading ? (
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900">
                Loading roles from database...
              </div>
            ) : roles.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900">
                No roles found. Click Create New Role to add one.
              </div>
            ) : roles.map((r) => {
              const isSelected = selectedRole?.id === r.id;
              const isDefault = Boolean(r.isSystem || r.code === 'SUPERADMIN');

              return (
                <motion.div
                  key={r.id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelectedRole(r)}
                  className={`group relative flex cursor-pointer flex-col rounded-xl border p-3.5 transition ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/40 shadow-sm dark:border-blue-500 dark:bg-blue-950/30'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                      {r.name}
                      {r.code === 'SUPERADMIN' && (
                        <span title="Protected System Superadmin">
                          <Lock className="h-3 w-3 text-red-500" />
                        </span>
                      )}
                    </span>
                    <span className="rounded px-2 py-0.5 font-mono text-[10px] font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {r.code}
                    </span>
                  </div>

                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                    {r.description}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                      {r.allowedPaths.includes('*') ? 'All Modules Unlocked' : `${r.allowedPaths.length} Modules Allowed`}
                    </span>

                    {!isDefault && (
                      <MotionButton
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRole(r);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition"
                        title="Delete Role"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </MotionButton>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Permission Matrix for Selected Role */}
        <div className="lg:col-span-8 space-y-4">
          {selectedRole ? (
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Access Matrix: {selectedRole.name}
                  </h3>
                  <span className="font-mono text-xs text-slate-400">[{selectedRole.code}]</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{selectedRole.description}</p>
              </div>

              {selectedRole.code === 'SUPERADMIN' ? (
                <div className="inline-flex items-center space-x-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                  <Lock className="h-3.5 w-3.5" />
                  <span>Unrestricted Master Override</span>
                </div>
              ) : (
                <div className="text-xs text-slate-400">
                  Toggle checkboxes below to instantly update route access for this role.
                </div>
              )}
            </div>

            {/* Modules Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                    <th className="py-2.5 px-3 font-semibold">Subsystem Group</th>
                    <th className="py-2.5 px-3 font-semibold">Module Name</th>
                    <th className="py-2.5 px-3 font-semibold">System Route</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Access State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {SYSTEM_MODULES.map((mod) => {
                    const isAllowed = selectedRole.allowedPaths.includes('*') || selectedRole.allowedPaths.includes(mod.path);
                    const isSuper = selectedRole.code === 'SUPERADMIN';

                    return (
                      <tr
                        key={mod.id}
                        className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/30 ${
                          isAllowed ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/30 opacity-60 dark:bg-slate-950/30'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-medium text-slate-500">{mod.group}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">
                          {mod.name}
                          <div className="text-[10px] font-normal text-slate-400">{mod.description}</div>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400">{mod.path}</td>
                        <td className="py-2.5 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={isAllowed}
                            disabled={isSuper}
                            onChange={() => handleTogglePath(mod.path)}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 disabled:cursor-not-allowed dark:border-slate-700"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900">
              Select a role on the left to configure its module permissions.
            </div>
          )}
        </div>
      </div>
      )}

      {/* Modal: Create User Login Account */}
      <AnimatedModal isOpen={isNewUserModalOpen} onClose={() => setIsNewUserModalOpen(false)} maxWidthClass="max-w-md">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Create User Login Account</h3>
            </div>
            <MotionButton
              onClick={() => setIsNewUserModalOpen(false)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              ✕
            </MotionButton>
          </div>
          <form onSubmit={handleCreateUser} className="mt-4 space-y-3 text-xs">
            {userError && (
              <div className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {userError}
              </div>
            )}
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Ayesha Siddika"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300">Username</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. HR_AYESHA"
                  value={userUsername}
                  onChange={(e) => setUserUsername(e.target.value.toUpperCase())}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono uppercase dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300">Assign Role</label>
                <select
                  required
                  value={userRoleCode}
                  onChange={(e) => setUserRoleCode(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono dark:border-slate-700 dark:bg-slate-800"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.code}>
                      {r.code} - {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300">Login Email</label>
              <input
                type="email"
                required
                placeholder="e.g. hr@regardsfashion.com"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300">Password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                placeholder="Strong password"
                value={userPassword}
                onChange={(e) => setUserPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300">Factory Unit</label>
              <input
                type="text"
                value={userFactory}
                onChange={(e) => setUserFactory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <MotionButton
                type="button"
                onClick={() => setIsNewUserModalOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700"
              >
                Cancel
              </MotionButton>
              <MotionButton
                type="submit"
                disabled={userSubmitting}
                className="rounded-lg bg-blue-600 px-4 py-2 font-bold text-white shadow hover:bg-blue-700 disabled:opacity-60"
              >
                {userSubmitting ? 'Creating...' : 'Create User'}
              </MotionButton>
            </div>
          </form>
        </div>
      </AnimatedModal>

      {/* Modal: Create New Role */}
      <AnimatedModal isOpen={isNewRoleModalOpen} onClose={() => setIsNewRoleModalOpen(false)} maxWidthClass="max-w-md">
          <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <ShieldPlus className="h-5 w-5 text-blue-600" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Create New Factory Role</h3>
              </div>
              <MotionButton
                onClick={() => setIsNewRoleModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </MotionButton>
            </div>

            <form onSubmit={handleCreateNewRole} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Role Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Commercial Officer, QA Manager"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Role Code (Unique Identifier)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. COMMERCIAL, QA_INSPECTOR"
                  value={newRoleCode}
                  onChange={(e) => setNewRoleCode(e.target.value.toUpperCase())}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs uppercase font-mono focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Role Purpose / Duties</label>
                <textarea
                  placeholder="Describe key responsibilities in the factory..."
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  rows={3}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <MotionButton
                  type="button"
                  onClick={() => setIsNewRoleModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </MotionButton>
                <MotionButton
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-blue-700"
                >
                  Provision Role
                </MotionButton>
              </div>
            </form>
          </div>
      </AnimatedModal>
    </div>
  );
}
