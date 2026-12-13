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
import { INITIAL_ROLES, RoleDefinition } from '@/lib/rbac';
import { api } from '@/lib/api-client';
import { motion, AnimatePresence } from 'framer-motion';
import { MotionButton, MotionCard, AnimatedModal } from '@/components/MotionPrimitives';

interface ModuleConfig {
  id: string;
  name: string;
  group: string;
  path: string;
  description: string;
}

const SYSTEM_MODULES: ModuleConfig[] = [
  { id: 'buyers', name: 'Buyer Master Setup', group: 'Merchandising', path: '/merchandising/buyers', description: 'Buyer accounts, commission terms, brands' },
  { id: 'styles', name: 'Style Master & BOM', group: 'Merchandising', path: '/merchandising/styles', description: 'Garment specs, fabric BOM, trim consumption' },
  { id: 'breakdown', name: 'Set Breakdown', group: 'Merchandising', path: '/merchandising/set-breakdown', description: 'Pack ratio, item components, carton packs' },
  { id: 'pos', name: 'Purchase Order Entry', group: 'Merchandising', path: '/merchandising/purchase-orders', description: 'Order booking, PO pricing, delivery deadlines' },
  { id: 'combine', name: 'PO Combine (Job PO)', group: 'Merchandising', path: '/merchandising/po-combine', description: 'Batching multi-color POs into single knitting batch' },
  { id: 'workorders', name: 'Work Orders (8 Types)', group: 'Merchandising', path: '/merchandising/work-orders', description: 'Yarn, Knitting, Dyeing, Printing, Washing orders' },
  { id: 'costing', name: 'Pre-Costing & Margins', group: 'Merchandising', path: '/merchandising/costing', description: 'Confidential fabric cost, CM calculation, net profit' },

  { id: 'cutting', name: 'Daily Cutting Target', group: 'Production', path: '/production/cutting-target', description: 'Spreading table allocation, cut target vs actual' },
  { id: 'sewing', name: 'Daily Sewing Target', group: 'Production', path: '/production/sewing-target', description: 'Line allocation, operator targets, SMV balance' },
  { id: 'hourly', name: 'Hourly TV Display Board', group: 'Production', path: '/production/hourly-board', description: 'Real-time floor monitor for factory floor screens' },
  { id: 'finishing', name: 'Finishing & Packing', group: 'Production', path: '/production/finishing-target', description: 'Ironing, folding, polying, carton packaging' },
  { id: 'efficiency', name: 'Sewing Efficiency Report', group: 'Production', path: '/production/sewing-efficiency', description: 'DHU percentage, line efficiency tracking' },
  { id: 'pipelinestatus', name: 'Factory Pipeline Status', group: 'Production', path: '/production/factory-status', description: 'Complete 7-stage WIP monitoring overview' },

  { id: 'tna', name: 'TNA Job Schedule', group: 'Planning', path: '/planning/tna', description: 'Time & Action milestones, lead time management' },
  { id: 'missing', name: 'Missing Actual Dates', group: 'Planning', path: '/planning/missing-dates', description: 'Critical bottlenecks and overdue floor events' },

  { id: 'serial', name: 'Job Serial Format', group: 'Settings', path: '/settings/job-serial-format', description: 'Custom PO numbering patterns and year prefixes' },
  { id: 'limits', name: 'Cutting Limit Set', group: 'Settings', path: '/settings/cutting-limit', description: 'Factory excess cutting allowance formulas' },
  { id: 'parts', name: 'Garment Anatomical Parts', group: 'Settings', path: '/settings/garment-parts', description: '11 factory body & trim anatomical panels' },
  { id: 'roles', name: 'Roles & Security Matrix', group: 'Settings', path: '/settings/roles', description: 'Super Admin permission provisioning' },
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

  { id: 'comp-machines', name: 'Machine Maintenance Registry', group: 'Compliance', path: '/compliance/machines', description: 'Floor sewing/cutting machine preventive maintenance' },
  { id: 'comp-audits', name: 'Buyer Audit & Safety Compliance', group: 'Compliance', path: '/compliance/audits', description: 'BSCI, WRAP, RSC & fire/structural safety audits' },
];

export default function RolesManagementPage() {
  const [roles, setRoles] = useState<RoleDefinition[]>(INITIAL_ROLES);
  const [selectedRole, setSelectedRole] = useState<RoleDefinition>(INITIAL_ROLES[0]);
  const [isNewRoleModalOpen, setIsNewRoleModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleCode, setNewRoleCode] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load dynamic roles from backend API (with localStorage fallback)
  useEffect(() => {
    api
      .get<Array<{
        id: string;
        code: string;
        name: string;
        description?: string;
        color?: string;
        permissions?: Array<{ routePath: string; canRead: boolean }>;
      }>>('/settings/roles?limit=50')
      .then((res) => {
        if (res.data && res.data.length > 0) {
          const mapped: RoleDefinition[] = res.data.map((r) => ({
            id: r.id,
            name: r.name,
            code: r.code as RoleDefinition['code'],
            description: r.description || '',
            color: r.color || 'bg-indigo-500/10 text-indigo-600 border-indigo-200 dark:border-indigo-900',
            allowedPaths:
              r.code === 'SUPERADMIN'
                ? ['*']
                : (r.permissions || []).filter((p) => p.canRead).map((p) => p.routePath),
          }));
          setRoles(mapped);
          setSelectedRole(mapped[0]);
          localStorage.setItem('rg_custom_roles', JSON.stringify(mapped));
        }
      })
      .catch(() => {
        const saved = localStorage.getItem('rg_custom_roles');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            setRoles(parsed);
            setSelectedRole(parsed[0]);
          } catch (e) {
            console.error(e);
          }
        }
      });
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
    if (selectedRole.code === 'SUPERADMIN') return; // Cannot alter Super Admin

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
      allowedPaths: ['/dashboard'],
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
        permissions: buildPermissionsPayload(['/dashboard']),
      });
      if (res.data?.id) {
        const persisted = { ...newRole, id: res.data.id };
        setRoles((prev) => prev.map((r) => (r.id === tempId ? persisted : r)));
        setSelectedRole(persisted);
      }
    } catch {}
  };

  const handleDeleteRole = async (roleId: string) => {
    if (['role-superadmin', 'role-merchandiser', 'role-planner', 'role-production'].includes(roleId)) {
      alert('System primary roles cannot be deleted.');
      return;
    }
    const nextRoles = roles.filter((r) => r.id !== roleId);
    setRoles(nextRoles);
    setSelectedRole(nextRoles[0]);
    localStorage.setItem('rg_custom_roles', JSON.stringify(nextRoles));
    if (!roleId.startsWith('role-')) {
      await api.delete(`/settings/roles/${roleId}`).catch(() => undefined);
    }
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

        <div className="flex items-center space-x-3">
          <AnimatePresence>
          {saveSuccess && (
            <motion.span
              initial={{ opacity: 0, y: -4, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.95 }}
              className="flex items-center space-x-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded dark:bg-emerald-950/50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Permissions Synchronized</span>
            </motion.span>
          )}
          </AnimatePresence>
          <MotionButton
            onClick={() => setIsNewRoleModalOpen(true)}
            className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Create New Role</span>
          </MotionButton>
        </div>
      </div>

      {/* Main Grid: Left Roles List / Right Permission Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Role Selection */}
        <div className="lg:col-span-4 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Factory System Roles ({roles.length})
          </h2>

          <div className="space-y-2">
            {roles.map((r) => {
              const isSelected = selectedRole.id === r.id;
              const isDefault = ['role-superadmin', 'role-merchandiser', 'role-planner', 'role-production'].includes(r.id);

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
                          handleDeleteRole(r.id);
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
        </div>
      </div>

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
