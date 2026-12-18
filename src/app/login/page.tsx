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

type CategoryId = 'plan' | 'source' | 'produce' | 'business';

interface CategoryMeta {
  id: CategoryId;
  label: string;
  count: number;
  dotColor: string;
  stroke: string;
  glow: string;
  badgeBg: string;
}

const CATEGORIES: CategoryMeta[] = [
  {
    id: 'plan',
    label: 'Plan & sell',
    count: 3,
    dotColor: '#8b5cf6',
    stroke: '#8b5cf6',
    glow: 'rgba(139, 92, 246, 0.55)',
    badgeBg: 'rgba(139, 92, 246, 0.14)',
  },
  {
    id: 'source',
    label: 'Source & move',
    count: 4,
    dotColor: '#38bdf8',
    stroke: '#0ea5e9',
    glow: 'rgba(14, 165, 233, 0.55)',
    badgeBg: 'rgba(14, 165, 233, 0.14)',
  },
  {
    id: 'produce',
    label: 'Produce',
    count: 5,
    dotColor: '#10b981',
    stroke: '#10b981',
    glow: 'rgba(16, 185, 129, 0.55)',
    badgeBg: 'rgba(16, 185, 129, 0.14)',
  },
  {
    id: 'business',
    label: 'Run the business',
    count: 4,
    dotColor: '#f59e0b',
    stroke: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.55)',
    badgeBg: 'rgba(245, 158, 11, 0.14)',
  },
];

const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, CategoryMeta>;

interface WheelModule {
  label: string;
  shortLabel: string;
  category: CategoryId;
  col: number;
  row: number;
  tagline: string;
  description: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const WHEEL_MODULES: WheelModule[] = [
  {
    label: 'MERCHANDISING',
    shortLabel: 'Merchandising',
    category: 'plan',
    col: 1,
    row: -1.5,
    tagline: 'Buyers, Styles, BOM & Pre-Costing',
    description: 'Manage buyer masters, style BOM consumption, size ratios, PO booking & PO combine batches.',
    icon: ShoppingBag,
  },
  {
    label: 'PLANNING',
    shortLabel: 'Planning',
    category: 'plan',
    col: 2,
    row: -1,
    tagline: 'TNA Critical Path & Lead-Time',
    description: 'Monitor Time & Action calendars, milestone deadlines, and missing actual date watchdogs.',
    icon: BarChart3,
  },
  {
    label: 'COMMERCIAL',
    shortLabel: 'Commercial',
    category: 'plan',
    col: 2,
    row: 0,
    tagline: 'Export L/C, BTB L/C & Shipments',
    description: 'Track Master L/Cs, supplier Back-to-Back L/Cs, ex-factory stuffing, and BL/AWB manifests.',
    icon: Building2,
  },
  {
    label: 'PROCUREMENT',
    shortLabel: 'Procurement',
    category: 'source',
    col: 2,
    row: 1,
    tagline: '8 Work Order Types & Suppliers',
    description: 'Issue Fabric, Yarn Dye, Yarn Twist, Block, Process & Accessories bookings from POs.',
    icon: ShoppingCart,
  },
  {
    label: 'TRIMS & ACC.',
    shortLabel: 'Trims & Acc.',
    category: 'source',
    col: 1,
    row: 1.5,
    tagline: 'Thread, Labels, Buttons & Cartons',
    description: 'Monitor sewing thread cones, care labels, polybags & carton balances with reorder alerts.',
    icon: Package,
  },
  {
    label: 'STORE',
    shortLabel: 'Store',
    category: 'source',
    col: -1,
    row: 1.5,
    tagline: 'Fabric, Yarn & Roll Inventory',
    description: 'Control grey & finished fabric GSM, dye batch lots, rack bins, and cutting floor issues.',
    icon: Store,
  },
  {
    label: 'LOGISTIC',
    shortLabel: 'Logistic',
    category: 'source',
    col: -2,
    row: 1,
    tagline: 'Carton Manifests & Port Dispatch',
    description: 'Coordinate sea/air freight bookings, master cartons, container dispatch & destination ports.',
    icon: Truck,
  },
  {
    label: 'TEXTILE',
    shortLabel: 'Textile',
    category: 'produce',
    col: -2,
    row: 0,
    tagline: 'Knitting, Dyeing & Yarn Control',
    description: 'Calculate program yarn counts, knitting fabric weight (Kg/Dzn), and dyeing wastage allowances.',
    icon: Grid3X3,
  },
  {
    label: 'GARMENTS PROD.',
    shortLabel: 'Garments Prod.',
    category: 'produce',
    col: -2,
    row: -1,
    tagline: 'Cutting, Sewing & Finishing Floors',
    description: 'Run daily targets, real-time hourly TV display boards, and end-to-end WIP tracking.',
    icon: Shirt,
  },
  {
    label: 'PRINT & EMB.',
    shortLabel: 'Print & Emb.',
    category: 'produce',
    col: -1,
    row: -1.5,
    tagline: 'Wash, Screen Print, AOP & Embroidery',
    description: 'Issue outside subcontract gate challans and reconcile received vs. rejected panels.',
    icon: Palette,
  },
  {
    label: 'INDUSTRIAL ENG.',
    shortLabel: 'Industrial Eng.',
    category: 'produce',
    col: 0,
    row: -1,
    tagline: 'SMV, Line Balancing & CM Cost',
    description: 'Engineer garment SMV benchmarks, operator-to-helper ratios, and hourly line efficiency.',
    icon: Cpu,
  },
  {
    label: 'QUALITY CTRL',
    shortLabel: 'Quality Ctrl.',
    category: 'produce',
    col: 1,
    row: -0.5,
    tagline: 'Inline/Endline DHU% & AQL 2.5',
    description: 'Audit cutting, sewing & finishing defects, compute DHU% thresholds & track rejections.',
    icon: CheckCircle2,
  },
  {
    label: 'CONFIGURATION',
    shortLabel: 'Configuration',
    category: 'business',
    col: -1,
    row: -0.5,
    tagline: 'RBAC Security, Limits & Serials',
    description: 'Manage role permissions, multi-tier approval workflows, cutting limits & 11 garment panels.',
    icon: Settings,
  },
  {
    label: 'HR & PAYROLL',
    shortLabel: 'HR & Payroll',
    category: 'business',
    col: -1,
    row: 0.5,
    tagline: 'Workforce, Biometrics & Salary Sheet',
    description: 'Automate attendance, CL/SL/EL leave workflows, 2x OT wage sheets & printable payslips.',
    icon: IdCard,
  },
  {
    label: 'ACCOUNTING',
    shortLabel: 'Accounting',
    category: 'business',
    col: 0,
    row: 1,
    tagline: 'General Ledger, Vouchers & P&L',
    description: 'Maintain Chart of Accounts, Payment/Receipt/Contra vouchers & L/C bank realization.',
    icon: Calculator,
  },
  {
    label: 'MANAGEMENT',
    shortLabel: 'Management',
    category: 'business',
    col: 1,
    row: 0.5,
    tagline: 'Executive KPI & Factory Control',
    description: 'Real-time order FOB value, factory pipeline overview, shipment countdowns & approvals.',
    icon: Users,
  },
];

const HEX_CLIP_PATH = 'polygon(25% 4%, 75% 4%, 98% 50%, 75% 96%, 25% 96%, 2% 50%)';
const HEX_W = 110;
const HEX_H = 96;
const HEX_X_STEP = 90;
const HEX_Y_STEP = 102;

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
  const [activeCategory, setActiveCategory] = useState<CategoryId | null>(null);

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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_430px] xl:grid-cols-[minmax(0,1fr)_460px] bg-white text-[#0f172a]">
      {/* Left Hero Panel: Dark Navy 16-Module Hexagonal Honeycomb */}
      <div className="relative hidden lg:flex flex-col items-center justify-between overflow-hidden bg-[#060d1f] px-8 py-7 xl:px-12 text-white">
        {/* Subtle Ambient Background Glow */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_62%_48%,rgba(56,189,248,0.16)_0%,rgba(10,21,48,0.45)_45%,rgba(6,13,31,0)_78%)]" />

        <div className="h-1" />

        {/* Horizontal Hero Composition matching Reference Image 2 */}
        <div className="relative z-10 flex w-full max-w-[960px] flex-1 items-center justify-between gap-4 xl:gap-8">
          {/* Left Column: Headline + Vertical 4-Category Legend */}
          <div className="w-[245px] xl:w-[295px] shrink-0">
            <h2 className="text-[28px] xl:text-[36px] font-black leading-[1.1] tracking-tight text-white">
              16 modules.
              <span className="mt-1 block text-[#38bdf8]">One source of truth.</span>
            </h2>
            <p className="mt-3.5 text-xs xl:text-[13px] leading-relaxed text-slate-400">
              From merchandising to shipment, every department works from the same live data.
            </p>

            <div className="mt-6 space-y-2.5">
              {CATEGORIES.map((cat) => {
                const isSelected = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onMouseEnter={() => setActiveCategory(cat.id)}
                    onMouseLeave={() => setActiveCategory(null)}
                    onClick={() => setActiveCategory((prev) => (prev === cat.id ? null : cat.id))}
                    className={`flex w-full max-w-[235px] items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs xl:text-[13px] font-medium transition-all ${
                      isSelected
                        ? 'bg-white/10 text-white ring-1 ring-white/25'
                        : 'text-slate-200 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className="h-3 w-3 rotate-45 rounded-[2px]"
                        style={{ backgroundColor: cat.dotColor }}
                      />
                      <span>{cat.label}</span>
                    </span>
                    <span className="text-xs font-semibold tabular-nums text-slate-400">
                      {cat.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Large Animated 16-Module Hexagonal Honeycomb */}
          <div className="relative flex flex-1 items-center justify-center">
            <div className="relative h-[480px] w-[490px] origin-center scale-[0.92] xl:scale-[1.02] 2xl:scale-110">
            {/* Ghost top & bottom decorative hexagons matching reference */}
            {[
              { col: 0, row: -2 },
              { col: 0, row: 2 },
            ].map((ghost, gIdx) => (
              <div
                key={`ghost-${gIdx}`}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `calc(50% + ${ghost.col * HEX_X_STEP}px)`,
                  top: `calc(50% + ${ghost.row * HEX_Y_STEP}px)`,
                  width: `${HEX_W}px`,
                  height: `${HEX_H}px`,
                }}
              >
                <svg viewBox="0 0 104 90" className="h-full w-full opacity-25">
                  <polygon
                    points="26,3 78,3 102,45 78,87 26,87 2,45"
                    fill="#0a1329"
                    stroke="#1e293b"
                    strokeWidth="1.2"
                  />
                </svg>
              </div>
            ))}

            {/* 16 Interactive Module Hexagons */}
            {WHEEL_MODULES.map((mod, idx) => {
              const Icon = mod.icon;
              const cat = CATEGORY_MAP[mod.category];
              const isHovered = hoveredModule?.label === mod.label;
              const isCategoryMatch = !activeCategory || activeCategory === mod.category;
              const dimmed = activeCategory !== null && !isCategoryMatch && !isHovered;

              return (
                <motion.div
                  key={mod.label}
                  initial={{ opacity: 0, scale: 0.72 }}
                  animate={{
                    opacity: dimmed ? 0.3 : 1,
                    scale: isHovered ? 1.09 : 1,
                    y: isHovered ? -2 : [0, -2.5, 0],
                  }}
                  transition={{
                    opacity: { duration: 0.3, delay: idx * 0.025 },
                    scale: { type: 'spring', stiffness: 380, damping: 24 },
                    y: isHovered
                      ? { duration: 0.2 }
                      : { repeat: Infinity, duration: 3.6, delay: idx * 0.18, ease: 'easeInOut' },
                  }}
                  onMouseEnter={() => setHoveredModule(mod)}
                  onMouseLeave={() => setHoveredModule(null)}
                  onFocus={() => setHoveredModule(mod)}
                  onBlur={() => setHoveredModule(null)}
                  tabIndex={0}
                  role="button"
                  aria-label={`${mod.shortLabel}: ${mod.tagline}`}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer outline-none"
                  style={{
                    left: `calc(50% + ${mod.col * HEX_X_STEP}px)`,
                    top: `calc(50% + ${mod.row * HEX_Y_STEP}px)`,
                    width: `${HEX_W}px`,
                    height: `${HEX_H}px`,
                    zIndex: isHovered ? 30 : 15,
                    filter: isHovered ? `drop-shadow(0 0 14px ${cat.glow})` : 'none',
                  }}
                >
                  <svg viewBox="0 0 104 90" className="absolute inset-0 h-full w-full">
                    <polygon
                      points="26,3 78,3 102,45 78,87 26,87 2,45"
                      fill={isHovered ? '#0f1d3d' : '#091228'}
                      stroke={cat.stroke}
                      strokeOpacity={isHovered ? 1 : 0.78}
                      strokeWidth={isHovered ? 2.2 : 1.5}
                    />
                  </svg>
                  <div
                    className="relative flex h-full w-full flex-col items-center justify-center px-2 text-center"
                    style={{ clipPath: HEX_CLIP_PATH }}
                  >
                    <Icon
                      className="mb-1 h-4 w-4 transition-transform duration-200 group-hover:scale-110"
                      style={{ color: isHovered ? '#ffffff' : cat.dotColor }}
                    />
                    <span className="text-[9.5px] font-semibold leading-tight tracking-tight text-slate-100">
                      {mod.shortLabel}
                    </span>
                  </div>
                </motion.div>
              );
            })}

            {/* Center Glowing White ERP Hexagon */}
            <motion.div
              animate={{
                scale: hoveredModule ? 1.05 : [1, 1.03, 1],
              }}
              transition={
                hoveredModule
                  ? { duration: 0.2 }
                  : { repeat: Infinity, duration: 3.4, ease: 'easeInOut' }
              }
              className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
              style={{
                width: `${HEX_W + 6}px`,
                height: `${HEX_H + 6}px`,
                filter: 'drop-shadow(0 0 22px rgba(255, 255, 255, 0.45))',
              }}
            >
              <svg viewBox="0 0 104 90" className="absolute inset-0 h-full w-full">
                <polygon
                  points="26,3 78,3 102,45 78,87 26,87 2,45"
                  fill="#ffffff"
                  stroke="#bae6fd"
                  strokeWidth="2"
                />
              </svg>
              <div className="relative flex h-full w-full flex-col items-center justify-center px-2 text-center">
                <AnimatePresence mode="wait">
                  {hoveredModule ? (
                    <motion.div
                      key={hoveredModule.label}
                      initial={{ opacity: 0, scale: 0.88 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.88 }}
                      transition={{ duration: 0.16, ease: ERP_EASE }}
                      className="flex flex-col items-center justify-center"
                    >
                      {React.createElement(hoveredModule.icon, {
                        className: 'mb-1 h-5 w-5',
                        style: { color: CATEGORY_MAP[hoveredModule.category].dotColor },
                      })}
                      <span className="text-[9.5px] font-black leading-tight text-[#0b2b5e]">
                        {hoveredModule.shortLabel}
                      </span>
                    </motion.div>
                  ) : (
                    <motion.span
                      key="erp-center"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.16, ease: ERP_EASE }}
                      className="text-2xl font-black tracking-wide text-[#0b2b5e]"
                    >
                      ERP
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
            </div>
          </div>
        </div>

        {/* Bottom Glassmorphic Info Banner (updates dynamically on hexagon hover) */}
        <div className="relative z-10 w-full max-w-[560px] min-h-[72px] rounded-xl border border-slate-700/60 bg-[#0b152c]/85 px-5 py-3 shadow-xl backdrop-blur-md transition-colors">
          <AnimatePresence mode="wait">
            {hoveredModule ? (
              <motion.div
                key={hoveredModule.label}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: ERP_EASE }}
                className="flex items-start gap-3.5"
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15"
                  style={{
                    backgroundColor: CATEGORY_MAP[hoveredModule.category].badgeBg,
                    color: CATEGORY_MAP[hoveredModule.category].dotColor,
                  }}
                >
                  {React.createElement(hoveredModule.icon, { className: 'h-4 w-4' })}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider"
                      style={{
                        backgroundColor: CATEGORY_MAP[hoveredModule.category].badgeBg,
                        color: CATEGORY_MAP[hoveredModule.category].dotColor,
                      }}
                    >
                      {hoveredModule.label}
                    </span>
                    <h3 className="truncate text-xs font-bold text-white">
                      {hoveredModule.tagline}
                    </h3>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-300">
                    {hoveredModule.description}
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="default-banner"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: ERP_EASE }}
                className="flex items-center gap-3.5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-400/30 bg-sky-500/15 text-sky-300">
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
      <div className="flex min-h-screen flex-col justify-between bg-white px-6 py-6 sm:px-10 lg:px-8">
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
