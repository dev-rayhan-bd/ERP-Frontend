'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  UserCheck,
  KeyRound,
  Sparkles,
  AlertCircle,
  ArrowRight,
  ShieldAlert,
  Award,
  CheckCircle2,
} from 'lucide-react';
import { api, ApiClientError, setAuthSession } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface LoginResponseData {
  requiresOtp?: boolean;
  identifier?: string;
  accessToken?: string;
  refreshToken?: string;
  user?: {
    id: string;
    username: string;
    email: string;
    name: string;
    role: string;
    roleName: string;
    factory: string;
  };
}

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otpMode, setOtpMode] = useState(false);
  const [otpIdentifier, setOtpIdentifier] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const demoAccounts = [
    {
      role: 'System Super Admin',
      user: 'regardstech.team@gmail.com',
      pass: 'ChangeMe@1234!',
      badge: 'Full Governance & Role Creation',
      icon: ShieldAlert,
      color:
        'border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/30 text-red-700 dark:text-red-300',
    },
    {
      role: 'Production Merchandiser',
      user: 'REGARDSTECH',
      pass: '',
      badge: 'Styles, POs, Pre-Costing & Margins',
      icon: UserCheck,
      color:
        'border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300',
    },
    {
      role: 'Planning & TNA Manager',
      user: 'PLANNER',
      pass: '',
      badge: 'Time & Action, Capacity & Critical Dates',
      icon: Award,
      color:
        'border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300',
    },
    {
      role: 'Floor Production Admin',
      user: 'PRODUCTION',
      pass: '',
      badge: 'Cutting, Sewing, Finishing & Hourly Board',
      icon: KeyRound,
      color:
        'border-purple-200 dark:border-purple-900 bg-purple-50/50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300',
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
    setInfo('');

    try {
      const res = await api.post<LoginResponseData>(
        '/auth/login',
        { identifier: username.trim(), password },
        { skipAuthRedirect: true }
      );

      if (res.data?.requiresOtp) {
        setOtpMode(true);
        setOtpIdentifier(res.data.identifier || username.trim());
        setInfo('A 6-digit OTP has been sent to your email.');
        setLoading(false);
        return;
      }

      if (res.data?.accessToken && res.data?.user) {
        setAuthSession({
          accessToken: res.data.accessToken,
          refreshToken: res.data.refreshToken,
          user: res.data.user,
        });
        window.location.href = '/dashboard';
      }
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to reach authentication server.'
      );
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await api.post<LoginResponseData>(
        '/auth/otp/verify',
        { identifier: otpIdentifier, otp: otpCode.trim(), purpose: 'LOGIN_2FA' },
        { skipAuthRedirect: true }
      );

      if (res.data?.accessToken && res.data?.user) {
        setAuthSession({
          accessToken: res.data.accessToken,
          refreshToken: res.data.refreshToken,
          user: res.data.user,
        });
        window.location.href = '/dashboard';
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'OTP verification failed.');
      setLoading(false);
    }
  };

  const handlePrefillAccount = (identifier: string, defaultPass: string) => {
    setOtpMode(false);
    setError('');
    setUsername(identifier);
    setPassword(defaultPass);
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
          <p className="mt-1 text-xs text-blue-100">
            Role-Based Access Control & Enterprise Factory Security
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Quick Role Prefill */}
          <div className="rounded-xl border border-dashed border-blue-300 bg-blue-50/50 p-4 dark:border-blue-900 dark:bg-blue-950/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300">
                <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>Enterprise Role Quick-Fill</span>
              </div>
              <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                JWT + RBAC
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
              Select a role account to pre-fill credentials and sign in via secured backend JWT authentication:
            </p>

            <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {demoAccounts.map((demo) => {
                const Icon = demo.icon;
                return (
                  <button
                    key={demo.user}
                    type="button"
                    onClick={() => handlePrefillAccount(demo.user, demo.pass)}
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
                    <div className="mt-2 text-[10px] opacity-80 line-clamp-2">{demo.badge}</div>
                    <div className="mt-2 text-[9px] font-mono font-semibold tracking-wider opacity-60 truncate w-full">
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
              {otpMode ? 'two-factor otp verification' : 'secured employee login'}
            </span>
          </div>

          {error && (
            <div className="flex items-center space-x-2 rounded-lg bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950/50 dark:text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="flex items-center space-x-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{info}</span>
            </div>
          )}

          {!otpMode ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="login-identifier">Email / Employee ID / Username</Label>
                <Input
                  id="login-identifier"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. regardstech.team@gmail.com or SUPERADMIN"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="login-password">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Authenticating with RBAC Engine...' : 'Sign In to Workspace'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="otp-code">6-Digit Verification Code</Label>
                <Input
                  id="otp-code"
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
                  required
                />
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setOtpMode(false);
                    setOtpCode('');
                    setError('');
                  }}
                  className="w-1/3"
                >
                  Back
                </Button>
                <Button type="submit" disabled={loading} className="w-2/3">
                  {loading ? 'Verifying OTP...' : 'Verify & Sign In'}
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-slate-50 px-6 py-3 text-center text-[11px] text-slate-400 dark:border-slate-800 dark:bg-slate-950">
          RegardsGarmentsERP Enterprise Security Edition &bull; JWT + Bcrypt + OTP + RBAC
        </div>
      </div>
    </div>
  );
}
