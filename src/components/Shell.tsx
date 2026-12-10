'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  Search,
  Moon,
  Sun,
  Bell,
  LayoutDashboard,
  Layers,
  Scissors,
  Shirt,
  CalendarDays,
  FileSpreadsheet,
  Settings,
  ChevronDown,
  LogOut,
  Sliders,
  DollarSign,
  Activity,
  CheckCircle2,
  Package,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Users,
} from 'lucide-react';
import { PRESET_USERS, UserSession, RoleDefinition, INITIAL_ROLES, isPathAllowedForRole } from '@/lib/rbac';
import { api, clearAuthSession, setAuthSession } from '@/lib/api-client';

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [company, setCompany] = useState('Regards Fashion Ltd.');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  // RBAC User Session State
  const [currentUser, setCurrentUser] = useState<UserSession>(PRESET_USERS.SUPERADMIN);
  const [customRoles, setCustomRoles] = useState<RoleDefinition[]>(INITIAL_ROLES);

  // Sync theme, user session & custom roles from localStorage
  useEffect(() => {
    // Theme
    const savedTheme = localStorage.getItem('rg_theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }

    // User Session: verify with backend /auth/me
    const savedUser = localStorage.getItem('rg_user');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        console.error(e);
      }
    }

    api
      .get<UserSession>('/auth/me')
      .then((res) => {
        if (res.data) {
          setCurrentUser(res.data);
          setAuthSession({ user: res.data });
        }
      })
      .catch(() => {
        clearAuthSession();
        router.push('/login');
      });

    // Custom Roles
    const savedRoles = localStorage.getItem('rg_custom_roles');
    if (savedRoles) {
      try {
        setCustomRoles(JSON.parse(savedRoles));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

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

  const allNavigation = [
    {
      name: 'Management',
      icon: LayoutDashboard,
      href: '/dashboard',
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
      name: 'Garments Production',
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
      name: 'Planning & TNA',
      icon: CalendarDays,
      items: [
        { name: 'TNA Job List', href: '/planning/tna' },
        { name: 'Missing Actual Date Engine', href: '/planning/missing-dates' },
      ],
    },
    {
      name: 'Payroll & HRMS',
      icon: Users,
      items: [
        { name: 'Manpower Lock Budget', href: '/payroll/manpower-budget' },
        { name: 'Manpower Requisition', href: '/payroll/manpower-requisition' },
        { name: 'Attendance Details Timecard', href: '/payroll/attendance-details' },
        { name: 'Manual Attendance & Tour', href: '/payroll/tour-entry' },
        { name: 'Employee Master Directory', href: '/payroll/employees' },
        { name: 'Bulk Biometric & Image Vault', href: '/payroll/bulk-upload' },
        { name: 'Leave Application & Entitlement', href: '/payroll/leave-application' },
        { name: 'Leave Approval Console', href: '/payroll/leave-approval' },
        { name: 'HR Reference Masters', href: '/payroll/master-config' },
        { name: 'HR & Recruitment Reports', href: '/payroll/reports' },
      ],
    },
    {
      name: 'Master Configuration',
      icon: Settings,
      items: [
        { name: 'Roles & Security RBAC', href: '/settings/roles' },
        { name: 'Approval Workflow Groups', href: '/settings/approval-groups' },
        { name: 'Job Serial Format', href: '/settings/job-serial-format' },
        { name: 'Cutting Limit Set', href: '/settings/cutting-limit' },
        { name: 'Garment Parts (11 Panels)', href: '/settings/garment-parts' },
      ],
    },
  ];

  // Dynamically filter navigation based on user's active RBAC permissions
  const filteredNavigation = allNavigation
    .map((group) => {
      if (!group.items) {
        const allowed = isPathAllowedForRole(group.href!, currentUser.role, customRoles);
        return allowed ? group : null;
      }
      const allowedItems = group.items.filter((item) =>
        isPathAllowedForRole(item.href, currentUser.role, customRoles)
      );
      if (allowedItems.length === 0) return null;
      return {
        ...group,
        items: allowedItems,
      };
    })
    .filter(Boolean) as typeof allNavigation;

  const isCurrentPathAuthorized = isPathAllowedForRole(pathname, currentUser.role, customRoles);

  const companies = [
    'Regards Fashion Ltd.',
    'REGARDS FASHION LTD.',
    'Regard Garments Ltd.',
  ];

  if (pathname === '/login') {
    return <div className={`min-h-screen ${isDarkMode ? 'dark' : ''}`}>{children}</div>;
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Top Global Header */}
      <header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard" className="flex items-center space-x-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-bold text-white shadow-md">
              RG
            </div>
            <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
              Regards<span className="text-blue-600">GarmentsERP</span>
            </span>
          </Link>

          {/* Company Switcher Dropdown */}
          <div className="relative">
            <select
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="flex h-8 items-center rounded-md border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {companies.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Global Search Bar (Ctrl+K) */}
        <div className="relative hidden w-80 md:block">
          <Search className="absolute left-2.5 top-2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search menus, styles, POs (Ctrl+K)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-8 w-full rounded-md border border-slate-200 bg-slate-100 pl-8 pr-10 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:focus:bg-slate-900"
          />
          <kbd className="absolute right-2 top-1.5 rounded border border-slate-300 px-1.5 py-0.5 text-[10px] text-slate-400 dark:border-slate-600">
            ⌘K
          </kbd>
        </div>

        {/* Right Tools & User Profile */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Quick Seed Login Button */}
          <Link
            href="/login"
            className="flex items-center space-x-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 shadow-sm transition hover:bg-blue-100 hover:border-blue-300 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60"
            title="Switch User Role / Open 1-Click Login"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span className="hidden sm:inline">Role Switcher</span>
            <span className="sm:hidden">Role</span>
          </Link>

          <button
            onClick={toggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Toggle Light/Dark Theme"
          >
            {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button className="relative flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <Bell className="h-4 w-4" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500"></span>
          </button>

          {/* Active User Badge & Profile */}
          <div className="flex items-center space-x-2 border-l border-slate-200 pl-3 dark:border-slate-800">
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                currentUser.role === 'SUPERADMIN'
                  ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                  : currentUser.role === 'PLANNER'
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  : currentUser.role === 'PRODUCTION'
                  ? 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300'
                  : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
              }`}
            >
              {currentUser.username.slice(0, 2)}
            </div>
            <div className="hidden text-left text-xs lg:block">
              <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                <span>{currentUser.name}</span>
                {currentUser.role === 'SUPERADMIN' && (
                  <span className="rounded bg-red-100 px-1.5 py-0.2 text-[9px] font-black text-red-700 dark:bg-red-900/60 dark:text-red-300">
                    SUPER
                  </span>
                )}
              </p>
              <p className="text-[10px] text-slate-400">{currentUser.roleName}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await api.post('/auth/logout').catch(() => undefined);
                clearAuthSession();
                window.location.href = '/login';
              }}
              className="p-1 text-slate-400 hover:text-red-500 transition ml-1"
              title="Logout / Switch User"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Left Sidebar Navigation */}
        <aside className="sticky top-14 flex h-[calc(100vh-3.5rem)] w-64 flex-col border-r border-slate-200 bg-white px-3 py-4 overflow-y-auto dark:border-slate-800 dark:bg-slate-900">
          {/* Active Role Indicator */}
          <div className="mb-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span>Active Privilege</span>
              <span className="font-mono text-blue-600 dark:text-blue-400">{currentUser.role}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[150px]">
                {currentUser.roleName}
              </span>
              <Link href="/login" className="text-[10px] text-blue-600 hover:underline dark:text-blue-400 font-bold">
                Switch
              </Link>
            </div>
          </div>

          <nav className="space-y-1">
            {filteredNavigation.map((group) => {
              const Icon = group.icon;
              const isGroupActive = activeMenu === group.name || (group.items && group.items.some((i) => pathname === i.href));

              if (!group.items) {
                return (
                  <Link
                    key={group.name}
                    href={group.href || '#'}
                    className={`flex items-center space-x-3 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                      pathname === group.href
                        ? 'bg-blue-50 text-blue-600 font-bold dark:bg-blue-950 dark:text-blue-400'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{group.name}</span>
                  </Link>
                );
              }

              return (
                <div key={group.name} className="pt-2">
                  <button
                    onClick={() => setActiveMenu(activeMenu === group.name ? null : group.name)}
                    className="flex w-full items-center justify-between rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50"
                  >
                    <div className="flex items-center space-x-2.5">
                      <Icon className="h-4 w-4 text-slate-500" />
                      <span>{group.name}</span>
                    </div>
                    <ChevronDown
                      className={`h-3 w-3 transform transition-transform ${isGroupActive ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {isGroupActive && (
                    <div className="mt-1 space-y-0.5 pl-7">
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`block rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                            pathname === item.href
                              ? 'bg-blue-50 font-bold text-blue-600 dark:bg-blue-950 dark:text-blue-400'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                          }`}
                        >
                          {item.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace Body or 403 Forbidden Access Guard */}
        <main className="flex-1 p-6 overflow-x-hidden bg-slate-50 dark:bg-slate-950">
          {!isCurrentPathAuthorized ? (
            <div className="flex min-h-[60vh] flex-col items-center justify-center text-center p-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 shadow-inner">
                <ShieldAlert className="h-9 w-9" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                Access Restricted (403 Forbidden)
              </h2>
              <p className="mt-1.5 max-w-md text-xs text-slate-500">
                Your current role <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">[{currentUser.role}]</span> ({currentUser.roleName}) does not have permission to access the route <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px] dark:bg-slate-800">{pathname}</code>.
              </p>
              <div className="mt-5 flex items-center space-x-3">
                <Link
                  href="/dashboard"
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Return to Dashboard
                </Link>
                <Link
                  href="/login"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-blue-700"
                >
                  Switch to Super Admin
                </Link>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
