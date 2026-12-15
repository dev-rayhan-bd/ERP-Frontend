'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  Search,
  Moon,
  Sun,
  Bell,
  Briefcase,
  Layers,
  Scissors,
  CalendarDays,
  Settings,
  ChevronDown,
  ChevronsUpDown,
  PanelLeft,
  Home,
  Check,
  Folder,
  ShieldAlert,
  ShieldCheck,
  LogOut,
  Loader2,
  IdCard,
  Users,
  Calculator,
  Package,
  Sparkles,
  Ship,
  Wrench,
} from 'lucide-react';
import { UserSession, RoleDefinition, INITIAL_ROLES, isPathAllowedForRole } from '@/lib/rbac';
import { api, clearAuthSession, setAuthSession } from '@/lib/api-client';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { ErpRouteBar } from '@/components/ErpLoading';
import { ERP_EASE, MotionButton } from '@/components/MotionPrimitives';

interface NavLeaf {
  name: string;
  href: string;
}

interface NavFolder {
  name: string;
  items: NavLeaf[];
}

interface NavGroup {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  items?: NavLeaf[];
  folders?: NavFolder[];
}

const ALL_NAVIGATION: NavGroup[] = [
  {
    name: 'Management',
    icon: Briefcase,
    href: '/dashboard',
  },
  {
    name: 'Master Settings',
    icon: Settings,
    items: [
      { name: 'Roles & Security RBAC', href: '/settings/roles' },
      { name: 'AI Automation & Audit', href: '/settings/automations' },
      { name: 'Approval Workflow Groups', href: '/settings/approval-groups' },
      { name: 'Job Serial Format', href: '/settings/job-serial-format' },
      { name: 'Cutting Limit Set', href: '/settings/cutting-limit' },
      { name: 'Garment Parts (11 Panels)', href: '/settings/garment-parts' },
    ],
  },
  {
    name: 'Merchandising',
    icon: Layers,
    items: [
      { name: 'Buyer Setup', href: '/merchandising/buyers' },
      { name: 'Buyer Brand Setup', href: '/merchandising/buyer-brands' },
      { name: 'Buying Agent Setup', href: '/merchandising/buying-agents' },
      { name: 'Style Master & BOM', href: '/merchandising/styles' },
      { name: 'Set Breakdown', href: '/merchandising/set-breakdown' },
      { name: 'Size Library Master', href: '/merchandising/sizes' },
      { name: 'Season Master', href: '/merchandising/seasons' },
      { name: 'Purchase Order Entry', href: '/merchandising/purchase-orders' },
      { name: 'PO Combine (Job PO)', href: '/merchandising/po-combine' },
      { name: 'Work Orders (8 Types)', href: '/merchandising/work-orders' },
      { name: 'Pre-Costing Summary', href: '/merchandising/costing' },
    ],
  },
  {
    name: 'Fabric & Store',
    icon: Package,
    items: [
      { name: 'Fabric & Yarn Inventory', href: '/inventory/fabric-store' },
      { name: 'Trims & Accessories Store', href: '/inventory/trims-store' },
    ],
  },
  {
    name: 'GMT Production',
    icon: Scissors,
    items: [
      { name: 'Daily Cutting Target', href: '/production/cutting-target' },
      { name: 'Daily Sewing Target', href: '/production/sewing-target' },
      { name: 'Daily Finishing Target', href: '/production/finishing-target' },
      { name: 'Hourly TV Sewing Board', href: '/production/hourly-board' },
      { name: 'Hourly TV Finishing Board', href: '/production/hourly-finishing-board' },
      { name: 'Sewing Efficiency Report', href: '/production/sewing-efficiency' },
      { name: 'Factory Production Pipeline', href: '/production/factory-status' },
      { name: 'GMT Employee Roster Bridge', href: '/production/gmt-hrm' },
    ],
  },
  {
    name: 'Quality Assurance',
    icon: ShieldCheck,
    items: [
      { name: 'Inline & Endline DHU Inspection', href: '/quality/inspection' },
      { name: 'Defect & Rejection Ledger', href: '/quality/rejections' },
    ],
  },
  {
    name: 'Wash & Subcontract',
    icon: Sparkles,
    items: [
      { name: 'Wash, Print & Embroidery', href: '/subcontract/embellishment' },
    ],
  },
  {
    name: 'Planning',
    icon: CalendarDays,
    items: [
      { name: 'TNA Dashboard', href: '/planning/tna' },
      { name: 'Missing Actual Date Engine', href: '/planning/missing-dates' },
    ],
  },
  {
    name: 'Commercial & Export',
    icon: Ship,
    items: [
      { name: 'Back-to-Back (BTB) L/C', href: '/commercial/btb-lc' },
      { name: 'Shipment & Packing Tracker', href: '/commercial/shipments' },
    ],
  },
  {
    name: 'IE',
    icon: Users,
    items: [
      { name: 'Pre-Costing & SMV Engine', href: '/merchandising/costing' },
      { name: 'Line Balancing & Sewing Target', href: '/production/sewing-target' },
      { name: 'Sewing Efficiency & CM Report', href: '/production/sewing-efficiency' },
    ],
  },
  {
    name: 'Accounting & Finance',
    icon: Calculator,
    items: [
      { name: 'Accounting Control Center', href: '/accounting/overview' },
      { name: 'Voucher & Expense Ledger', href: '/accounting/vouchers' },
      { name: 'Chart of Accounts & Trial Balance', href: '/accounting/chart-of-accounts' },
      { name: 'Export L/C & Receivables', href: '/accounting/receivables-payables' },
    ],
  },
  {
    name: 'HR & Payroll',
    icon: IdCard,
    folders: [
      {
        name: 'HR Operations',
        items: [
          { name: 'HR Control Center', href: '/hr/overview' },
          { name: 'Monthly Salary Sheet & Payslips', href: '/payroll/salary-sheet' },
        ],
      },
      {
        name: 'Manpower',
        items: [
          { name: 'Manpower Lock Budget', href: '/payroll/manpower-budget' },
          { name: 'Manpower Requisition', href: '/payroll/manpower-requisition' },
        ],
      },
      {
        name: 'Attendance Correction',
        items: [
          { name: 'Attendance Details', href: '/payroll/attendance-details' },
          { name: 'Manual Attendance & Tour', href: '/payroll/tour-entry' },
        ],
      },
      {
        name: 'Employee Information',
        items: [
          { name: 'Employee Information Entry', href: '/payroll/employees' },
          { name: 'Bulk Biometric & Image Upload', href: '/payroll/bulk-upload' },
        ],
      },
      {
        name: 'Leave Management',
        items: [
          { name: 'Leave Application', href: '/payroll/leave-application' },
          { name: 'Leave Approval Console', href: '/payroll/leave-approval' },
          { name: 'HR Reference Masters', href: '/payroll/master-config' },
          { name: 'HR & Recruitment Reports', href: '/payroll/reports' },
        ],
      },
    ],
  },
  {
    name: 'Maintenance & Compliance',
    icon: Wrench,
    items: [
      { name: 'Machine Maintenance Registry', href: '/compliance/machines' },
      { name: 'Buyer Audit & Safety Compliance', href: '/compliance/audits' },
    ],
  },
];

function getAllLeaves(group: NavGroup): NavLeaf[] {
  if (group.items) return group.items;
  if (group.folders) return group.folders.flatMap((f) => f.items);
  return [];
}

interface ExtendedUserSession extends UserSession {
  baseRole?: UserSession['role'];
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [company, setCompany] = useState('REGARDS FASHION LTD.');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isNavigating, setIsNavigating] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({
    'HR Operations': true,
    Manpower: true,
    'Attendance Correction': true,
    'Employee Information': true,
    'Leave Management': true,
  });

  const [authChecked, setAuthChecked] = useState(pathname === '/login');
  const [currentUser, setCurrentUser] = useState<ExtendedUserSession | null>(null);
  const [customRoles, setCustomRoles] = useState<RoleDefinition[]>([]);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(false);

  useEffect(() => {
    setIsNavigating(false);
    setRoleMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isNavigating) return;
    const timer = setTimeout(() => setIsNavigating(false), 4000);
    return () => clearTimeout(timer);
  }, [isNavigating]);

  const handleNavClick = (href: string) => {
    if (href !== pathname) setIsNavigating(true);
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem('rg_theme');
    const dark = savedTheme === 'dark';
    document.documentElement.classList.toggle('dark', dark);
    setIsDarkMode(dark);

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
            code: r.code as RoleDefinition['code'],
            name: r.name,
            description: r.description || '',
            color: r.color || 'bg-blue-500/10 text-blue-600 border-blue-200',
            allowedPaths:
              r.code === 'SUPERADMIN'
                ? ['*']
                : (r.permissions || []).filter((p) => p.canRead).map((p) => p.routePath),
          }));
          setCustomRoles(mapped);
          localStorage.setItem('rg_custom_roles', JSON.stringify(mapped));
        }
      })
      .catch(() => undefined);

    const savedRoles = localStorage.getItem('rg_custom_roles');
    if (savedRoles) {
      try {
        setCustomRoles(JSON.parse(savedRoles));
      } catch (e) {
        console.error(e);
      }
    }

    if (pathname === '/login') {
      setAuthChecked(true);
      return;
    }

    let cancelled = false;
    api
      .get<ExtendedUserSession>('/auth/me')
      .then((res) => {
        if (cancelled) return;
        if (!res.data) {
          clearAuthSession();
          router.replace('/login');
          return;
        }
        const savedUserRaw = localStorage.getItem('rg_user');
        let previewRole: ExtendedUserSession['role'] | undefined;
        let previewRoleName: string | undefined;
        if (savedUserRaw && res.data.role === 'SUPERADMIN') {
          try {
            const parsed = JSON.parse(savedUserRaw) as ExtendedUserSession;
            if (parsed.baseRole === 'SUPERADMIN' && parsed.role) {
              previewRole = parsed.role;
              previewRoleName = parsed.roleName;
            }
          } catch {}
        }
        const sessionUser: ExtendedUserSession = {
          ...res.data,
          baseRole: res.data.role,
          role: previewRole || res.data.role,
          roleName: previewRoleName || res.data.roleName,
        };
        setCurrentUser(sessionUser);
        setAuthSession({ user: sessionUser });
        setAuthChecked(true);
      })
      .catch(() => {
        if (cancelled) return;
        clearAuthSession();
        router.replace('/login');
      });

    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  const allAvailableRoles = useMemo(() => {
    return customRoles;
  }, [customRoles]);

  const filteredNavigation = useMemo(() => {
    const activeRole = currentUser?.role;
    if (!activeRole || activeRole === 'SUPERADMIN') return ALL_NAVIGATION;
    return ALL_NAVIGATION.map((group) => {
      if (group.href) {
        return isPathAllowedForRole(group.href, activeRole, customRoles) ? group : null;
      }
      if (group.items) {
        const allowedItems = group.items.filter((i) =>
          isPathAllowedForRole(i.href, activeRole, customRoles)
        );
        return allowedItems.length > 0 ? { ...group, items: allowedItems } : null;
      }
      if (group.folders) {
        const allowedFolders = group.folders
          .map((f) => ({
            ...f,
            items: f.items.filter((i) => isPathAllowedForRole(i.href, activeRole, customRoles)),
          }))
          .filter((f) => f.items.length > 0);
        return allowedFolders.length > 0 ? { ...group, folders: allowedFolders } : null;
      }
      return null;
    }).filter(Boolean) as NavGroup[];
  }, [currentUser?.role, customRoles]);

  const firstAllowedRoute = useMemo(() => {
    return filteredNavigation
      .flatMap((g) => (g.href ? [{ name: g.name, href: g.href }] : getAllLeaves(g)))
      .find((l) => l.href !== pathname);
  }, [filteredNavigation, pathname]);

  useEffect(() => {
    if (!authChecked || !currentUser || pathname === '/login') return;
    if (customRoles.length === 0 && currentUser.role !== 'SUPERADMIN') return;
    const allowed = isPathAllowedForRole(pathname, currentUser.role, customRoles);
    if (!allowed && pathname === '/dashboard' && firstAllowedRoute) {
      router.replace(firstAllowedRoute.href);
    }
  }, [authChecked, currentUser, customRoles, pathname, firstAllowedRoute, router]);

  const searchableMenus = useMemo(() => {
    const all: NavLeaf[] = [];
    for (const grp of filteredNavigation) {
      if (grp.href) all.push({ name: grp.name, href: grp.href });
      all.push(...getAllLeaves(grp));
    }
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return all.filter((item) => item.name.toLowerCase().includes(q)).slice(0, 7);
  }, [searchQuery, filteredNavigation]);

  const currentPageTitle = useMemo(() => {
    if (pathname === '/dashboard') return 'Management Dashboard';
    for (const grp of ALL_NAVIGATION) {
      for (const leaf of getAllLeaves(grp)) {
        if (leaf.href === pathname) return leaf.name;
      }
    }
    return 'Regards ERP';
  }, [pathname]);

  if (pathname === '/login') {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen">{children}</div>
      </MotionConfig>
    );
  }

  if (!authChecked || !currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-black">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-[#0b63f6]" />
          <span className="text-xs font-semibold tracking-wide">Verifying secure session...</span>
        </div>
      </div>
    );
  }

  const isSuperAdminAccount = (currentUser.baseRole || currentUser.role) === 'SUPERADMIN';

  const handleSwitchRole = (roleDef: RoleDefinition) => {
    if (!isSuperAdminAccount || switchingRole) return;
    setSwitchingRole(true);
    try {
      const updatedUser: ExtendedUserSession = {
        ...currentUser,
        baseRole: 'SUPERADMIN',
        role: roleDef.code,
        roleName: roleDef.name,
      };
      setCurrentUser(updatedUser);
      setAuthSession({ user: updatedUser });
      setRoleMenuOpen(false);
    } finally {
      setSwitchingRole(false);
    }
  };

  const handleLogout = async () => {
    await api.post('/auth/logout').catch(() => undefined);
    clearAuthSession();
    router.replace('/login');
  };

  const toggleTheme = () => {
    if (isDarkMode) {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
      localStorage.setItem('rg_theme', 'light');
    } else {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
      localStorage.setItem('rg_theme', 'dark');
    }
  };

  const isCurrentPathAuthorized = isPathAllowedForRole(pathname, currentUser.role, customRoles);
  if (!isCurrentPathAuthorized && pathname === '/dashboard' && firstAllowedRoute) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-black">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-[#0b63f6]" />
          <span className="text-xs font-semibold tracking-wide">Opening {firstAllowedRoute.name}...</span>
        </div>
      </div>
    );
  }
  const companies = ['REGARDS FASHION LTD.', 'REGARD GARMENTS LTD.', 'ABLOOM DESIGN LTD.'];

  return (
    <MotionConfig reducedMotion="user">
      <div className={`min-h-screen flex ${isDarkMode ? 'dark bg-black text-zinc-100' : 'bg-white text-[#0f172a]'}`}>
        <ErpRouteBar isNavigating={isNavigating} />
        {sidebarOpen ? (
          <aside className="sticky top-0 flex h-screen w-[248px] shrink-0 flex-col justify-between border-r border-[#e2e8f0] bg-white dark:border-zinc-800 dark:bg-black">
            <div className="flex flex-col min-h-0 flex-1">
              <div className="flex h-14 shrink-0 items-center justify-between px-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1 rounded-lg px-1.5 py-1 hover:bg-slate-50 dark:hover:bg-slate-800/60">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#0b63f6] text-white shadow-2xs">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <select
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    aria-label="Active Factory"
                    className="w-full appearance-none truncate bg-transparent text-[11px] font-bold tracking-tight text-[#0f172a] focus:outline-none cursor-pointer dark:text-white"
                  >
                    {companies.map((c) => (
                      <option key={c} value={c} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                        {c}
                      </option>
                    ))}
                  </select>
                  <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-slate-400 pointer-events-none" />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-2.5 pb-3">
                <div className="px-2 pt-2 pb-1.5 text-[11px] font-medium text-[#94a3b8]">Module</div>
                <nav className="space-y-0.5">
                  {filteredNavigation.map((group) => {
                    const Icon = group.icon;
                    const leaves = getAllLeaves(group);
                    const containsActive = leaves.some((i) => pathname === i.href);
                    const isGroupOpen = activeMenu === group.name || (activeMenu === null && containsActive);

                    if (group.href) {
                      const active = pathname === group.href;
                      return (
                        <Link
                          key={group.name}
                          href={group.href}
                          onClick={() => handleNavClick(group.href!)}
                          className={`relative flex items-center justify-between rounded-md px-2.5 py-2 text-[13px] transition-colors ${
                            active
                              ? 'font-semibold text-[#0b63f6] dark:text-blue-400'
                              : 'font-medium text-[#1e293b] hover:bg-[#f8fafc] dark:text-slate-200 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="erp-active-nav-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-md bg-[#f1f5f9] dark:bg-slate-800"
                            />
                          )}
                          <div className="relative z-10 flex items-center gap-2.5">
                            <Icon className="h-4 w-4 text-[#475569] dark:text-slate-400" />
                            <span>{group.name}</span>
                          </div>
                        </Link>
                      );
                    }

                    return (
                      <div key={group.name}>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.985 }}
                          onClick={() => setActiveMenu(isGroupOpen ? '__none__' : group.name)}
                          className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-[13px] transition-colors ${
                            containsActive
                              ? 'bg-[#f8fafc] font-semibold text-[#0f172a] dark:bg-slate-800/60 dark:text-white'
                              : 'font-medium text-[#1e293b] hover:bg-[#f8fafc] dark:text-slate-200 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className="h-4 w-4 text-[#475569] dark:text-slate-400" />
                            <span>{group.name}</span>
                          </div>
                          <motion.span
                            animate={{ rotate: isGroupOpen ? 180 : 0 }}
                            transition={{ duration: 0.18 }}
                            className="flex items-center"
                          >
                            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                          </motion.span>
                        </motion.button>

                        <AnimatePresence initial={false}>
                          {isGroupOpen && group.items && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2, ease: ERP_EASE }}
                              className="overflow-hidden mt-0.5 space-y-0.5 pl-4"
                            >
                              {group.items.map((item) => {
                                const active = pathname === item.href;
                                return (
                                  <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => handleNavClick(item.href)}
                                    className={`relative flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[12px] transition-colors ${
                                      active
                                        ? 'font-semibold text-[#0b63f6] dark:text-blue-400'
                                        : 'text-[#334155] hover:bg-[#f8fafc] hover:text-[#0f172a] dark:text-slate-300 dark:hover:bg-slate-800/50'
                                    }`}
                                  >
                                    {active && (
                                      <motion.span
                                        layoutId="erp-active-nav-pill"
                                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                        className="absolute inset-0 rounded-md bg-[#f1f5f9] dark:bg-slate-800"
                                      />
                                    )}
                                    <Check className={`relative z-10 h-3.5 w-3.5 shrink-0 ${active ? 'text-[#0b63f6]' : 'text-[#475569] dark:text-slate-400'}`} />
                                    <span className="relative z-10 truncate">{item.name}</span>
                                  </Link>
                                );
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <AnimatePresence initial={false}>
                          {isGroupOpen && group.folders && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2, ease: ERP_EASE }}
                              className="overflow-hidden mt-0.5 space-y-0.5 pl-3"
                            >
                              {group.folders.map((folder) => {
                                const folderOpen = openFolders[folder.name] ?? true;
                                return (
                                  <div key={folder.name}>
                                    <motion.button
                                      type="button"
                                      whileTap={{ scale: 0.985 }}
                                      onClick={() =>
                                        setOpenFolders((prev) => ({ ...prev, [folder.name]: !folderOpen }))
                                      }
                                      className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-[12px] font-medium text-[#334155] hover:bg-[#f8fafc] dark:text-slate-300 dark:hover:bg-slate-800/50"
                                    >
                                      <span className="flex items-center gap-2 truncate">
                                        <Folder className="h-3.5 w-3.5 text-[#475569] shrink-0" />
                                        <span className="truncate">{folder.name}</span>
                                      </span>
                                      <motion.span
                                        animate={{ rotate: folderOpen ? 180 : 0 }}
                                        transition={{ duration: 0.18 }}
                                      >
                                        <ChevronDown className="h-3 w-3 text-slate-400" />
                                      </motion.span>
                                    </motion.button>
                                    <AnimatePresence initial={false}>
                                      {folderOpen && (
                                        <motion.div
                                          initial={{ opacity: 0, height: 0 }}
                                          animate={{ opacity: 1, height: 'auto' }}
                                          exit={{ opacity: 0, height: 0 }}
                                          transition={{ duration: 0.18, ease: ERP_EASE }}
                                          className="overflow-hidden mt-0.5 space-y-0.5 pl-3"
                                        >
                                          {folder.items.map((item) => {
                                            const active = pathname === item.href;
                                            return (
                                              <Link
                                                key={item.href}
                                                href={item.href}
                                                onClick={() => handleNavClick(item.href)}
                                                className={`relative flex items-center gap-2 rounded-md px-2 py-1.5 text-[12px] transition-colors ${
                                                  active
                                                    ? 'font-semibold text-[#0b63f6] dark:text-blue-400'
                                                    : 'text-[#334155] hover:bg-[#f8fafc] dark:text-slate-300 dark:hover:bg-slate-800/50'
                                                }`}
                                              >
                                                {active && (
                                                  <motion.span
                                                    layoutId="erp-active-nav-pill"
                                                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                                    className="absolute inset-0 rounded-md bg-[#f1f5f9] dark:bg-slate-800"
                                                  />
                                                )}
                                                <Check className={`relative z-10 h-3.5 w-3.5 shrink-0 ${active ? 'text-[#0b63f6]' : 'text-[#475569] dark:text-slate-400'}`} />
                                                <span className="relative z-10 truncate">{item.name}</span>
                                              </Link>
                                            );
                                          })}
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                );
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </nav>
              </div>
            </div>

            <div className="p-2.5 space-y-1.5">
              <div className="flex items-center justify-between rounded-xl border border-[#e2e8f0] bg-white px-2.5 py-2 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0b63f6]/10 text-xs font-bold text-[#0b63f6] dark:bg-blue-950 dark:text-blue-300">
                    {currentUser.name.slice(0, 1)}
                  </div>
                  <div className="min-w-0 text-left">
                    <p className="truncate text-[11px] font-bold uppercase text-[#0f172a] dark:text-white">
                      {currentUser.name}
                    </p>
                    <p className="truncate text-[10px] font-medium text-[#64748b]">
                      {currentUser.role}
                      {isSuperAdminAccount && currentUser.role !== 'SUPERADMIN' ? ' (Super View)' : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign Out"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </aside>
        ) : (
          <aside className="sticky top-0 flex h-screen w-14 shrink-0 flex-col items-center justify-between border-r border-[#e2e8f0] bg-white py-3 dark:border-zinc-800 dark:bg-black">
            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                title={`${company} — Expand Sidebar`}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0b63f6] text-white shadow-2xs transition hover:bg-[#0952cc]"
              >
                <Building2 className="h-4 w-4" />
              </button>

              <nav className="mt-2 flex flex-col items-center gap-1.5">
                {filteredNavigation.map((group) => {
                  const Icon = group.icon;
                  const leaves = getAllLeaves(group);
                  const isActive = group.href
                    ? pathname === group.href
                    : leaves.some((i) => pathname === i.href);

                  if (group.href) {
                    return (
                      <Link
                        key={group.name}
                        href={group.href}
                        title={group.name}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                          isActive
                            ? 'bg-[#f1f5f9] text-[#0b63f6] dark:bg-zinc-900 dark:text-blue-400'
                            : 'text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a] dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </Link>
                    );
                  }

                  return (
                    <button
                      key={group.name}
                      type="button"
                      title={group.name}
                      onClick={() => {
                        setActiveMenu(group.name);
                        setSidebarOpen(true);
                      }}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                        isActive
                          ? 'bg-[#f1f5f9] text-[#0b63f6] dark:bg-zinc-900 dark:text-blue-400'
                          : 'text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a] dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  );
                })}
              </nav>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title={`${currentUser.name} (${currentUser.role}) — Sign Out`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e2e8f0] bg-[#f1f5f9] text-xs font-bold text-[#334155] hover:border-rose-400 hover:text-rose-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            >
              {currentUser.name.slice(0, 1)}
            </button>
          </aside>
        )}

        <div className="flex min-w-0 flex-1 flex-col bg-white dark:bg-black">
          <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-[#e2e8f0] bg-white px-4 dark:border-zinc-800 dark:bg-black">
            <div className="flex items-center gap-2 min-w-0">
              <MotionButton
                type="button"
                onClick={() => setSidebarOpen((p) => !p)}
                title="Toggle Sidebar"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#475569] hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <PanelLeft className="h-4 w-4" />
              </MotionButton>
              <Link
                href="/dashboard"
                onClick={() => handleNavClick('/dashboard')}
                title="Dashboard Home"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#475569] hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Home className="h-4 w-4" />
              </Link>
              <span className="ml-1 truncate text-sm font-semibold text-[#0f172a] dark:text-white">
                {currentPageTitle}
              </span>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="relative hidden md:block w-60">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search menus..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#e2e8f0] bg-white pl-8 pr-3 text-xs text-[#0f172a] placeholder:text-slate-400 focus:border-[#0b63f6] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                <AnimatePresence>
                  {searchableMenus.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-0 top-9 z-40 w-full rounded-lg border border-[#e2e8f0] bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-900"
                    >
                      {searchableMenus.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => {
                            setSearchQuery('');
                            handleNavClick(item.href);
                          }}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs text-[#334155] hover:bg-[#f1f5f9] hover:text-[#0b63f6] dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Check className="h-3 w-3 text-slate-400" />
                          <span className="truncate">{item.name}</span>
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {isSuperAdminAccount && (
                <div className="relative">
                  <MotionButton
                    type="button"
                    disabled={switchingRole}
                    onClick={() => setRoleMenuOpen((p) => !p)}
                    title="Super Admin: Switch Active Role View"
                    className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-bold transition ${
                      currentUser.role === 'SUPERADMIN'
                        ? 'border-blue-200 bg-blue-50 text-[#0b63f6] hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300'
                        : 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden sm:inline">Role:</span>
                    <span>{currentUser.role}</span>
                    <ChevronDown className="h-3 w-3 shrink-0" />
                  </MotionButton>

                  <AnimatePresence>
                    {roleMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-10 z-50 w-72 overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
                      >
                        <div className="border-b border-slate-100 bg-slate-50/80 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/60">
                          <p className="text-[11px] font-bold text-[#0f172a] dark:text-white">
                            Super Admin Role Switcher
                          </p>
                          <p className="text-[10px] text-[#64748b]">
                            Switch between factory role perspectives
                          </p>
                        </div>
                        <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5">
                          {allAvailableRoles.map((r) => {
                            const isSelected = currentUser.role === r.code;
                            return (
                              <button
                                key={r.id}
                                type="button"
                                disabled={switchingRole}
                                onClick={() => handleSwitchRole(r)}
                                className={`flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition ${
                                  isSelected
                                    ? 'bg-blue-50 text-[#0b63f6] dark:bg-blue-950/60 dark:text-blue-300'
                                    : 'hover:bg-slate-50 text-[#334155] dark:text-slate-200 dark:hover:bg-slate-800'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[11px] font-bold">{r.name}</span>
                                    <span className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[9px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                      {r.code}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 line-clamp-1 text-[10px] text-[#64748b]">
                                    {r.description}
                                  </p>
                                </div>
                                {isSelected && <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0b63f6]" />}
                              </button>
                            );
                          })}
                        </div>
                        <div className="border-t border-slate-100 p-1.5 dark:border-slate-800">
                          <Link
                            href="/settings/roles"
                            onClick={() => {
                              setRoleMenuOpen(false);
                              handleNavClick('/settings/roles');
                            }}
                            className="flex w-full items-center justify-center rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-[#0b63f6] hover:bg-blue-50 dark:hover:bg-blue-950/40"
                          >
                            Manage Roles &amp; Permissions
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              <Link
                href="/dashboard"
                onClick={() => handleNavClick('/dashboard')}
                className="hidden sm:inline text-xs font-bold text-[#0b63f6] hover:underline whitespace-nowrap"
              >
                Regards ERP
              </Link>

              <MotionButton
                type="button"
                title="Notifications"
                className="relative flex h-8 w-8 items-center justify-center rounded-md text-[#475569] hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Bell className="h-4 w-4" />
              </MotionButton>

              <MotionButton
                type="button"
                onClick={toggleTheme}
                title="Toggle Light/Dark Theme"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#e2e8f0] bg-[#f8fafc] text-[#475569] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <motion.span
                  key={isDarkMode ? 'sun' : 'moon'}
                  initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </motion.span>
              </MotionButton>
            </div>
          </header>

          <main className="flex-1 bg-white p-5 sm:p-6 overflow-x-hidden dark:bg-black">
            {!isCurrentPathAuthorized ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="flex min-h-[60vh] flex-col items-center justify-center text-center p-6"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 shadow-inner">
                  <ShieldAlert className="h-9 w-9" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#0f172a] dark:text-white">
                  Access Restricted (403 Forbidden)
                </h2>
                <p className="mt-1.5 max-w-md text-xs text-[#64748b]">
                  Your current role <span className="font-bold text-[#0f172a] dark:text-slate-200 font-mono">[{currentUser.role}]</span> ({currentUser.roleName}) does not have permission to access the route <code className="bg-slate-100 px-1 py-0.5 rounded text-[11px] dark:bg-slate-800">{pathname}</code>.
                </p>
                <div className="mt-5 flex items-center space-x-3">
                  {(() => {
                    const firstAllowed = filteredNavigation
                      .flatMap((g) => (g.href ? [{ name: g.name, href: g.href }] : getAllLeaves(g)))
                      .find((l) => l.href !== pathname);
                    if (!firstAllowed) return null;
                    return (
                      <Link
                        href={firstAllowed.href}
                        onClick={() => handleNavClick(firstAllowed.href)}
                        className="rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] shadow-2xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        Go to {firstAllowed.name}
                      </Link>
                    );
                  })()}
                  {isSuperAdminAccount ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleSwitchRole(
                          customRoles.find((r) => r.code === 'SUPERADMIN') || INITIAL_ROLES[0]
                        )
                      }
                      className="rounded-lg bg-[#0b63f6] px-4 py-2 text-xs font-bold text-white shadow hover:bg-[#0952cc]"
                    >
                      Return to Super Admin Role
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="rounded-lg bg-[#0b63f6] px-4 py-2 text-xs font-bold text-white shadow hover:bg-[#0952cc]"
                    >
                      Sign Out
                    </button>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: ERP_EASE }}
              >
                {children}
              </motion.div>
            )}
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
