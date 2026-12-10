'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ArrowRight,
  Building2,
  AlertCircle,
  ShoppingBag,
  BarChart3,
  Store,
  Shirt,
  Grid3X3,
  Cpu,
  Users,
  Settings,
  Calculator,
  Palette,
  ShoppingCart,
  IdCard,
  CheckCircle2,
  Truck,
  Package,
  Loader2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MotionButton, ERP_EASE } from '@/components/MotionPrimitives';
import { api, ApiClientError, setAuthSession } from '@/lib/api-client';

interface WheelModule {
  label: string;
  tagline: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const WHEEL_MODULES: WheelModule[] = [
  {
    label: 'MERCHANDISING',
    tagline: 'Buyers, Styles, BOM & Pre-Costing',
    description: 'Manage buyer masters, style BOM consumption, size ratios, PO booking & PO combine batches.',
    icon: ShoppingBag,
  },
  {
    label: 'PLANNING',
    tagline: 'TNA Critical Path & Lead-Time',
    description: 'Monitor Time & Action calendars, milestone deadlines, and missing actual date watchdogs.',
    icon: BarChart3,
  },
  {
    label: 'STORE',
    tagline: 'Fabric, Yarn & Roll Inventory',
    description: 'Control grey & finished fabric GSM, dye batch lots, rack bins, and cutting floor issues.',
    icon: Store,
  },
  {
    label: 'GARMENTS PROD.',
    tagline: 'Cutting, Sewing & Finishing Floors',
    description: 'Run daily targets, real-time hourly TV display boards, and end-to-end WIP tracking.',
    icon: Shirt,
  },
  {
    label: 'TEXTILE',
    tagline: 'Knitting, Dyeing & Yarn Control',
    description: 'Calculate program yarn counts, knitting fabric weight (Kg/Dzn), and dyeing wastage allowances.',
    icon: Grid3X3,
  },
  {
    label: 'COMMERCIAL',
    tagline: 'Export L/C, BTB L/C & Shipments',
    description: 'Track Master L/Cs, supplier Back-to-Back L/Cs, ex-factory stuffing, and BL/AWB manifests.',
    icon: Building2,
  },
  {
    label: 'INDUSTRIAL ENG.',
    tagline: 'SMV, Line Balancing & CM Cost',
    description: 'Engineer garment SMV benchmarks, operator-to-helper ratios, and hourly line efficiency.',
    icon: Cpu,
  },
  {
    label: 'MANAGEMENT',
    tagline: 'Executive KPI & Factory Control',
    description: 'Real-time order FOB value, factory pipeline overview, shipment countdowns & approvals.',
    icon: Users,
  },
  {
    label: 'CONFIGURATION',
    tagline: 'RBAC Security, Limits & Serials',
    description: 'Manage role permissions, multi-tier approval workflows, cutting limits & 11 garment panels.',
    icon: Settings,
  },
  {
    label: 'ACCOUNTING',
    tagline: 'General Ledger, Vouchers & P&L',
    description: 'Maintain Chart of Accounts, Payment/Receipt/Contra vouchers & L/C bank realization.',
    icon: Calculator,
  },
  {
    label: 'PRINT & EMB.',
    tagline: 'Wash, Screen Print, AOP & Embroidery',
    description: 'Issue outside subcontract gate challans and reconcile received vs. rejected panels.',
    icon: Palette,
  },
  {
    label: 'PROCUREMENT',
    tagline: '8 Work Order Types & Suppliers',
    description: 'Issue Fabric, Yarn Dye, Yarn Twist, Block, Process & Accessories bookings from POs.',
    icon: ShoppingCart,
  },
  {
    label: 'HR & PAYROLL',
    tagline: 'Workforce, Biometrics & Salary Sheet',
    description: 'Automate attendance, CL/SL/EL leave workflows, 2x OT wage sheets & printable payslips.',
    icon: IdCard,
  },
  {
    label: 'QUALITY CTRL',
    tagline: 'Inline/Endline DHU% & AQL 2.5',
    description: 'Audit cutting, sewing & finishing defects, compute DHU% thresholds & track rejections.',
    icon: CheckCircle2,
  },
  {
    label: 'LOGISTIC',
    tagline: 'Carton Manifests & Port Dispatch',
    description: 'Coordinate sea/air freight bookings, master cartons, container dispatch & destination ports.',
    icon: Truck,
  },
  {
    label: 'TRIMS & ACC.',
    tagline: 'Thread, Labels, Buttons & Cartons',
    description: 'Monitor sewing thread cones, care labels, polybags & carton balances with reorder alerts.',
    icon: Package,
  },
];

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
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [company, setCompany] = useState('Regards Fashion Ltd.');
  const [otpMode, setOtpMode] = useState(false);
  const [otpIdentifier, setOtpIdentifier] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hoveredModule, setHoveredModule] = useState<WheelModule | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please enter both User Name and Password.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await api.post<LoginResponseData>(
        '/auth/login',
        { identifier: username.trim(), password },
        { skipAuthRedirect: true }
      );

      if (res.data?.requiresOtp) {
        setOtpMode(true);
        setOtpIdentifier(res.data.identifier || username.trim());
        setLoading(false);
        return;
      }

      if (res.data?.accessToken && res.data?.user) {
        setAuthSession({
          accessToken: res.data.accessToken,
          refreshToken: res.data.refreshToken,
          user: res.data.user,
        });
        router.push('/dashboard');
      } else {
        setError('Invalid user name or password.');
        setLoading(false);
      }
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to reach authentication service. Please try again.'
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
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'OTP verification failed.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white text-[#0f172a]">
      {/* Left Hero Panel: Deep Navy-Blue Tech ERP Wheel (matching reference) */}
      <div className="relative hidden lg:flex flex-col items-center justify-between overflow-hidden bg-[radial-gradient(circle_at_50%_46%,#0c52a3_0%,#083576_48%,#041840_100%)] p-8 text-white">
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
          viewBox="0 0 800 800"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="centerGlow" cx="50%" cy="46%" r="45%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#041840" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="800" height="800" fill="url(#centerGlow)" />
          <circle cx="400" cy="360" r="145" fill="none" stroke="#60a5fa" strokeOpacity="0.28" strokeWidth="1" />
          <circle cx="400" cy="360" r="215" fill="none" stroke="#60a5fa" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 5" />
          <circle cx="400" cy="360" r="275" fill="none" stroke="#60a5fa" strokeOpacity="0.16" strokeWidth="1" />
          <path d="M-40 690 Q 400 590 840 700" fill="none" stroke="#60a5fa" strokeOpacity="0.25" strokeWidth="1.2" />
          <path d="M-40 730 Q 400 630 840 740" fill="none" stroke="#38bdf8" strokeOpacity="0.18" strokeWidth="1" />
          <circle cx="95" cy="110" r="1.5" fill="#93c5fd" opacity="0.7" />
          <circle cx="170" cy="65" r="1" fill="#bae6fd" opacity="0.6" />
          <circle cx="670" cy="95" r="1.5" fill="#93c5fd" opacity="0.7" />
          <circle cx="725" cy="195" r="1.2" fill="#e0f2fe" opacity="0.6" />
          <circle cx="120" cy="560" r="1.2" fill="#93c5fd" opacity="0.5" />
          <circle cx="695" cy="545" r="1.5" fill="#bae6fd" opacity="0.6" />
        </svg>

        <div className="h-4" />

        {/* Orbital ERP Wheel */}
        <div className="relative flex h-[470px] w-[470px] items-center justify-center">
          {/* Slowly Rotating Orbital Track + Spokes + Cards */}
          <div
            className="erp-orbit-cw absolute inset-0"
            style={{ animationPlayState: hoveredModule ? 'paused' : 'running' }}
          >
            {WHEEL_MODULES.map((mod, idx) => {
              const angleDeg = idx * (360 / WHEEL_MODULES.length) - 90;
              const isActive = hoveredModule?.label === mod.label;
              return (
                <div
                  key={`line-${mod.label}`}
                  className={`pointer-events-none absolute left-1/2 top-1/2 h-[1px] w-[195px] origin-left transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-r from-sky-200 via-sky-300 to-sky-400/90 opacity-100'
                      : 'bg-gradient-to-r from-sky-300/50 via-sky-400/20 to-transparent opacity-80'
                  }`}
                  style={{ transform: `rotate(${angleDeg}deg)` }}
                />
              );
            })}

            {WHEEL_MODULES.map((mod, idx) => {
              const Icon = mod.icon;
              const angleRad = ((idx * (360 / WHEEL_MODULES.length) - 90) * Math.PI) / 180;
              const radius = 196;
              const x = Math.cos(angleRad) * radius;
              const y = Math.sin(angleRad) * radius;
              const isActive = hoveredModule?.label === mod.label;
              return (
                <div
                  key={mod.label}
                  className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
                >
                  <div
                    className="erp-orbit-ccw"
                    style={{ animationPlayState: hoveredModule ? 'paused' : 'running' }}
                  >
                    <motion.div
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{
                        opacity: 1,
                        scale: isActive ? 1.16 : 1,
                        y: isActive ? -3 : [0, -3, 0],
                      }}
                      transition={{
                        opacity: { duration: 0.35, delay: idx * 0.03, ease: ERP_EASE },
                        scale: { type: 'spring', stiffness: 380, damping: 24 },
                        y: isActive
                          ? { duration: 0.2 }
                          : { repeat: Infinity, duration: 3.2, delay: idx * 0.22, ease: 'easeInOut' },
                      }}
                      onMouseEnter={() => setHoveredModule(mod)}
                      onMouseLeave={() => setHoveredModule(null)}
                      onFocus={() => setHoveredModule(mod)}
                      onBlur={() => setHoveredModule(null)}
                      tabIndex={0}
                      role="button"
                      aria-label={`${mod.label}: ${mod.tagline}`}
                      className={`flex h-[60px] w-[62px] cursor-pointer flex-col items-center justify-center rounded-xl border px-1 text-center shadow-lg backdrop-blur-xs transition-colors outline-none ${
                        isActive
                          ? 'border-sky-300 bg-[#0d3c8c]/95 shadow-[0_0_24px_rgba(56,189,248,0.65)]'
                          : 'border-sky-400/35 bg-[#06265a]/90 hover:border-sky-300/80'
                      }`}
                    >
                      <Icon className={`h-4 w-4 mb-1 transition-colors ${isActive ? 'text-white' : 'text-sky-200'}`} />
                      <span className="text-[7px] font-bold leading-tight tracking-tight text-white/95">
                        {mod.label}
                      </span>
                    </motion.div>
                  </div>
                </div>
              );
            })}
          </div>

          <motion.div
            animate={{
              scale: hoveredModule ? 1.05 : [1, 1.04, 1],
              boxShadow: hoveredModule
                ? '0 0 68px rgba(56,189,248,0.9)'
                : [
                    '0 0 40px rgba(56,189,248,0.55)',
                    '0 0 65px rgba(56,189,248,0.85)',
                    '0 0 40px rgba(56,189,248,0.55)',
                  ],
            }}
            transition={
              hoveredModule
                ? { duration: 0.25 }
                : { repeat: Infinity, duration: 3.2, ease: 'easeInOut' }
            }
            className="relative z-10 flex h-36 w-36 items-center justify-center rounded-full bg-white ring-4 ring-sky-400/40 px-3 text-center"
          >
            <div className="pointer-events-none absolute inset-2 rounded-full border border-sky-100" />
            <AnimatePresence mode="wait">
              {hoveredModule ? (
                <motion.div
                  key={hoveredModule.label}
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={{ duration: 0.18, ease: ERP_EASE }}
                  className="relative flex flex-col items-center justify-center"
                >
                  {React.createElement(hoveredModule.icon, {
                    className: 'h-7 w-7 text-[#0b63f6] mb-1',
                  })}
                  <span className="text-[10px] font-black leading-tight tracking-wide text-[#0b2b5e]">
                    {hoveredModule.label}
                  </span>
                  <span className="mt-0.5 text-[8px] font-semibold text-sky-600">
                    ERP Module
                  </span>
                </motion.div>
              ) : (
                <motion.span
                  key="erp-default"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.18, ease: ERP_EASE }}
                  className="relative text-3xl font-black tracking-wide text-[#0b2b5e]"
                >
                  ERP
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Bottom Glassmorphic Info Banner (updates dynamically on card hover) */}
        <div className="relative z-10 w-full max-w-[445px] min-h-[86px] rounded-xl border border-sky-300/25 bg-[#06224e]/80 px-5 py-3.5 shadow-xl backdrop-blur-md transition-colors">
          <AnimatePresence mode="wait">
            {hoveredModule ? (
              <motion.div
                key={hoveredModule.label}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.18, ease: ERP_EASE }}
                className="flex items-start gap-3.5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sky-300/40 bg-sky-400/20 text-sky-200">
                  {React.createElement(hoveredModule.icon, { className: 'h-5 w-5' })}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-sky-400/20 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider text-sky-200">
                      {hoveredModule.label}
                    </span>
                    <h3 className="truncate text-xs font-bold text-white">
                      {hoveredModule.tagline}
                    </h3>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-200">
                    {hoveredModule.description}
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="default-banner"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.18, ease: ERP_EASE }}
                className="flex items-center gap-3.5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sky-400/30 bg-sky-500/15 text-sky-300">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Secure. Reliable. Intelligent</h3>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                    Enterprise solution designed for speed, accuracy and complete control. Hover any module above to explore.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right Sign-In Panel (Crisp White) */}
      <div className="flex min-h-screen flex-col justify-between bg-white px-6 py-6 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-md border-2 border-[#0b63f6] text-[#0b63f6] font-black text-xs">
                RG
              </div>
              <span className="text-xl font-black tracking-tight text-[#0f172a]">Regards</span>
            </div>
            <span className="hidden h-4 w-[1px] bg-slate-200 sm:inline-block" />
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500 sm:inline-block">
              Fast Accurate Information
            </span>
          </div>

          <div className="flex items-center gap-1.5 rounded-md border border-[#e2e8f0] bg-white px-2.5 py-1 text-xs font-medium text-[#334155] shadow-2xs">
            <Building2 className="h-3.5 w-3.5 text-slate-500" />
            <select
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="bg-transparent text-xs font-medium text-[#334155] focus:outline-none cursor-pointer"
              aria-label="Select Company"
            >
              <option value="Regards Fashion Ltd.">Regards Fashion Ltd.</option>
              <option value="Regard Garments Ltd.">Regard Garments Ltd.</option>
            </select>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: ERP_EASE }}
          className="mx-auto my-8 w-full max-w-[400px] space-y-5"
        >
          <div>
            <h1 className="text-[26px] font-bold tracking-tight text-[#0f172a]">
              {otpMode ? 'Two-Factor Verification' : 'Welcome back!'}
            </h1>
            <p className="mt-1 text-[13px] text-[#64748b]">
              {otpMode
                ? 'Enter the 6-digit verification code sent to your registered email.'
                : 'Sign in to continue to your Regards ERP workspace.'}
            </p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {!otpMode ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                  User Name
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter Your User Name"
                    className="h-11 w-full rounded-lg border border-[#cbd5e1] bg-white pl-10 pr-3.5 text-sm text-[#0f172a] placeholder:text-slate-400 focus:border-[#0b63f6] focus:outline-none focus:ring-2 focus:ring-[#0b63f6]/15"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-xs font-semibold text-[#334155]">Password</label>
                  <button
                    type="button"
                    onClick={() =>
                      setError('Password resets are managed by System Super Admin. Please contact your IT administrator.')
                    }
                    className="text-xs font-medium text-[#0b63f6] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter Your Password"
                    className="h-11 w-full rounded-lg border border-[#cbd5e1] bg-white pl-10 pr-10 text-sm text-[#0f172a] placeholder:text-slate-400 focus:border-[#0b63f6] focus:outline-none focus:ring-2 focus:ring-[#0b63f6]/15"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <MotionButton
                type="submit"
                disabled={loading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0b63f6] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0952cc] disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                {!loading && <ArrowRight className="h-4 w-4" />}
              </MotionButton>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                  6-Digit Verification Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
                  className="h-11 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 text-sm text-[#0f172a] placeholder:text-slate-400 focus:border-[#0b63f6] focus:outline-none focus:ring-2 focus:ring-[#0b63f6]/15"
                  required
                />
              </div>

              <div className="flex gap-2">
                <MotionButton
                  type="button"
                  onClick={() => {
                    setOtpMode(false);
                    setOtpCode('');
                    setError('');
                  }}
                  className="flex h-11 w-1/3 items-center justify-center rounded-lg border border-[#cbd5e1] bg-white text-sm font-semibold text-[#334155] hover:bg-slate-50"
                >
                  Back
                </MotionButton>
                <MotionButton
                  type="submit"
                  disabled={loading}
                  className="flex h-11 w-2/3 items-center justify-center gap-2 rounded-lg bg-[#0b63f6] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#0952cc] disabled:opacity-50"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{loading ? 'Verifying...' : 'Verify & Sign In'}</span>
                </MotionButton>
              </div>
            </form>
          )}

          <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-slate-800">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0b63f6]" />
              <span>Authorized Personnel Only</span>
            </div>
            <p className="mt-1 leading-relaxed text-slate-500">
              Public demo access is disabled. Sign in with your verified corporate credentials. Super Admin accounts can switch across all factory roles after login.
            </p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-100 pt-4 text-[11px] text-[#64748b]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#0b63f6]" />
            <span>Your data is protected with enterprise-grade security</span>
          </div>
          <span className="text-[10px] text-[#94a3b8]">
            © 2026 Regards ERP. All Rights Reserved.
          </span>
        </div>
      </div>
    </div>
  );
}
