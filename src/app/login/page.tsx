'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, UserCheck, KeyRound, Sparkles, AlertCircle, ArrowRight, ShieldAlert, Award } from 'lucide-react';
import { PRESET_USERS, AppRole } from '@/lib/rbac';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const demoAccounts = [
    {
      role: 'System Super Admin',
      user: 'SUPERADMIN',
      pass: '1234',
      badge: 'Full Governance & Role Creation',
      icon: ShieldAlert,
      color: 'border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/30 text-red-700 dark:text-red-300',
    },
    {
      role: 'Production Merchandiser',
      user: 'REGARDSTECH',
      pass: '1234',
      badge: 'Styles, POs, Pre-Costing & Margins',
      icon: UserCheck,
      color: 'border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300',
    },
    {
      role: 'Planning & TNA Manager',
      user: 'PLANNER',
      pass: '1234',
      badge: 'Time & Action, Capacity & Critical Dates',
      icon: Award,
      color: 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300',
    },
    {
      role: 'Floor Production Admin',
      user: 'PRODUCTION',
      pass: '1234',
      badge: 'Cutting, Sewing, Finishing & Hourly Board',
      icon: KeyRound,
      color: 'border-purple-200 dark:border-purple-900 bg-purple-50/50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300',
    },
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please provide valid credentials.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: username.trim(), password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || 'Invalid credentials.');
        setLoading(false);
        return;
      }

      localStorage.setItem('rg_user', JSON.stringify(data.user));
      window.location.href = '/dashboard';
    } catch {
      setError('Unable to reach authentication server.');
      setLoading(false);
    }
  };

  const handleQuickSeedLogin = (userKey: string) => {
    setLoading(true);
    const session = PRESET_USERS[userKey];
    if (session) {
      localStorage.setItem('rg_user', JSON.stringify(session));
    }
    setTimeout(() => {
      window.location.href = '/dashboard';
    }, 200);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 dark:bg-slate-950">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header / Brand */}
        <div className="border-b border-slate-100 bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 px-6 py-8 text-center text-white dark:border-slate-800">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md">
            <ShieldCheck className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-xl font-black tracking-tight">RegardsGarmentsERP</h1>
          <p className="mt-1 text-xs text-blue-100">Role-Based Access Control & Enterprise Factory Security</p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Quick Seed Demo Logins */}
          <div className="rounded-xl border border-dashed border-blue-300 bg-blue-50/50 p-4 dark:border-blue-900 dark:bg-blue-950/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300">
                <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>1-Click Role Simulation Login</span>
              </div>
              <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                RBAC Enabled
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
              Select an account to test role boundaries and automated screen permission restrictions:
            </p>

            <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {demoAccounts.map((demo) => {
                const Icon = demo.icon;
                return (
                  <button
                    key={demo.user}
                    type="button"
                    onClick={() => handleQuickSeedLogin(demo.user)}
                    disabled={loading}
                    className={`flex flex-col justify-between rounded-lg border p-3 text-left transition hover:scale-[1.01] active:scale-[0.99] shadow-sm ${demo.color}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center space-x-2">
                        <Icon className="h-4 w-4" />
                        <span className="font-bold text-xs">{demo.role}</span>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                    </div>
                    <div className="mt-2 text-[10px] opacity-80 line-clamp-2">
                      {demo.badge}
                    </div>
                    <div className="mt-2 text-[9px] font-mono font-semibold uppercase tracking-wider opacity-60">
                      ID: {demo.user}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
            </div>
            <span className="relative bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:bg-slate-900">
              or custom employee login
            </span>
          </div>

          {/* Regular Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="flex items-center space-x-2 rounded-lg bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950/50 dark:text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Email / Employee ID / Username
              </label>
              <div className="relative mt-1">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. regardstech.team@gmail.com or SUPERADMIN"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Password</label>
              <div className="relative mt-1">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 disabled:opacity-50"
            >
              {loading ? 'Authenticating with RBAC Engine...' : 'Sign In to Workspace'}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-slate-50 px-6 py-3 text-center text-[11px] text-slate-400 dark:border-slate-800 dark:bg-slate-950">
          RegardsGarmentsERP Enterprise Security Edition &bull; High Integrity RBAC Control
        </div>
      </div>
    </div>
  );
}
