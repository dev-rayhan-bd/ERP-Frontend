'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ShoppingBag,
  BarChart3,
  FileText,
  ShoppingCart,
  Store,
  Box,
  Truck,
  Shirt,
  Palette,
  Grid3X3,
  Cpu,
  CheckCircle2,
  Settings,
  IdCard,
  Calculator,
  Users,
  ArrowRight,
  LogIn,
} from 'lucide-react';

type CategoryKey = 'plan' | 'source' | 'produce' | 'business';

interface HexModule {
  id: string;
  label: string;
  category: CategoryKey;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  col: number; // 0..4
  row: number; // 0..3.5 (half-step supported for staggered honeycomb)
  delay: number;
}

const CATEGORIES: {
  key: CategoryKey;
  label: string;
  count: number;
  hexColor: string;
  stroke: string;
  glow: string;
  text: string;
}[] = [
  {
    key: 'plan',
    label: 'Plan & sell',
    count: 3,
    hexColor: 'bg-[#8b5cf6]',
    stroke: '#8b5cf6',
    glow: 'rgba(139, 92, 246, 0.35)',
    text: 'text-violet-300',
  },
  {
    key: 'source',
    label: 'Source & move',
    count: 4,
    hexColor: 'bg-[#22d3ee]',
    stroke: '#22d3ee',
    glow: 'rgba(34, 211, 238, 0.35)',
    text: 'text-cyan-300',
  },
  {
    key: 'produce',
    label: 'Produce',
    count: 5,
    hexColor: 'bg-[#10b981]',
    stroke: '#10b981',
    glow: 'rgba(16, 185, 129, 0.35)',
    text: 'text-emerald-300',
  },
  {
    key: 'business',
    label: 'Run the business',
    count: 4,
    hexColor: 'bg-[#f59e0b]',
    stroke: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.35)',
    text: 'text-amber-300',
  },
];

// Pointy-top / flat-top staggered honeycomb coordinates matching reference layout
const MODULES: HexModule[] = [
  // Col 0 (Left outer)
  { id: 'garments', label: 'Garments Prod.', category: 'produce', href: '/production/cutting-target', icon: Shirt, col: 0, row: 1, delay: 0.25 },
  { id: 'textile', label: 'Textile', category: 'produce', href: '/inventory/fabric-store', icon: Grid3X3, col: 0, row: 2, delay: 0.3 },
  { id: 'logistic', label: 'Logistic', category: 'source', href: '/commercial/shipments', icon: Truck, col: 0, row: 3, delay: 0.35 },

  // Col 1
  { id: 'print', label: 'Print & Emb.', category: 'produce', href: '/subcontract/embellishment', icon: Palette, col: 1, row: 0.5, delay: 0.2 },
  { id: 'config', label: 'Configuration', category: 'business', href: '/settings/roles', icon: Settings, col: 1, row: 1.5, delay: 0.12 },
  { id: 'hr', label: 'HR & Payroll', category: 'business', href: '/payroll/employees', icon: IdCard, col: 1, row: 2.5, delay: 0.14 },
  { id: 'store', label: 'Store', category: 'source', href: '/inventory/fabric-store', icon: Store, col: 1, row: 3.5, delay: 0.28 },

  // Col 2 (Center column with ERP hub at row 2)
  { id: 'ie', label: 'Industrial Eng.', category: 'produce', href: '/production/sewing-efficiency', icon: Cpu, col: 2, row: 1, delay: 0.1 },
  { id: 'accounting', label: 'Accounting', category: 'business', href: '/accounting/overview', icon: Calculator, col: 2, row: 3, delay: 0.16 },

  // Col 3
  { id: 'merchandising', label: 'Merchandising', category: 'plan', href: '/merchandising/buyers', icon: ShoppingBag, col: 3, row: 0.5, delay: 0.22 },
  { id: 'qc', label: 'Quality Ctrl.', category: 'produce', href: '/quality/inspection', icon: CheckCircle2, col: 3, row: 1.5, delay: 0.12 },
  { id: 'management', label: 'Management', category: 'business', href: '/dashboard', icon: Users, col: 3, row: 2.5, delay: 0.16 },
  { id: 'trims', label: 'Trims & Acc.', category: 'source', href: '/inventory/trims-store', icon: Box, col: 3, row: 3.5, delay: 0.3 },

  // Col 4 (Right outer)
  { id: 'planning', label: 'Planning', category: 'plan', href: '/planning/tna', icon: BarChart3, col: 4, row: 1, delay: 0.28 },
  { id: 'commercial', label: 'Commercial', category: 'plan', href: '/commercial/btb-lc', icon: FileText, col: 4, row: 2, delay: 0.32 },
  { id: 'procurement', label: 'Procurement', category: 'source', href: '/merchandising/work-orders', icon: ShoppingCart, col: 4, row: 3, delay: 0.36 },
];

const HEX_POINTS = '25,2 75,2 98,44 75,86 25,86 2,44';
const COL_STEP = 92;
const ROW_STEP = 104;

export default function LandingPage() {
  const [activeCategory, setActiveCategory] = useState<CategoryKey | null>(null);
  const [hoveredModule, setHoveredModule] = useState<HexModule | null>(null);

  const getCategoryStyle = (cat: CategoryKey) =>
    CATEGORIES.find((c) => c.key === cat) || CATEGORIES[0];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050c1a] text-white selection:bg-sky-500/30">
      {/* Subtle Ambient Background Gradients */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 70% 50%, rgba(14, 165, 233, 0.12) 0%, rgba(5, 12, 26, 0) 55%), radial-gradient(circle at 20% 25%, rgba(59, 130, 246, 0.08) 0%, rgba(5, 12, 26, 0) 45%)',
        }}
      />

      {/* Minimal Top Navbar */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0b63f6] text-xs font-black tracking-tight text-white">
            RG
          </div>
          <span className="text-sm font-bold tracking-tight text-white">
            Regards<span className="text-sky-400">ERP</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="rounded-lg border border-slate-700/80 bg-slate-900/60 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
          >
            Dashboard
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-600"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Sign In</span>
          </Link>
        </div>
      </header>

      {/* Hero Split Content */}
      <main className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 pb-16 pt-6 lg:grid-cols-12 lg:pt-10">
        {/* Left Copy + Category Legend */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="lg:col-span-5 space-y-6"
        >
          <div className="space-y-2">
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl leading-[1.12]">
              16 modules.
              <span className="block text-[#38bdf8]">One source of truth.</span>
            </h1>
            <p className="max-w-md pt-2 text-sm leading-relaxed text-slate-300/90 sm:text-base">
              From merchandising to shipment, every department works from the same live data.
            </p>
          </div>

          {/* 4 Interactive Category Legend Rows */}
          <div className="max-w-xs space-y-3 pt-2">
            {CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onMouseEnter={() => setActiveCategory(cat.key)}
                  onMouseLeave={() => setActiveCategory(null)}
                  onClick={() =>
                    setActiveCategory((prev) => (prev === cat.key ? null : cat.key))
                  }
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm transition ${
                    isSelected
                      ? 'bg-white/10 text-white'
                      : 'text-slate-200 hover:bg-white/5'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`inline-block h-3.5 w-3.5 ${cat.hexColor}`}
                      style={{
                        clipPath: 'polygon(25% 5%, 75% 5%, 98% 50%, 75% 95%, 25% 95%, 2% 50%)',
                      }}
                    />
                    <span className="font-medium">{cat.label}</span>
                  </span>
                  <span className="font-mono text-xs text-slate-400">{cat.count}</span>
                </button>
              );
            })}
          </div>

          {/* Action Buttons & Live Hover Status */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-[#38bdf8] px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-sky-300"
            >
              <span>Launch ERP Workspace</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            {hoveredModule && (
              <motion.span
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-slate-400"
              >
                Module: <strong className="text-white">{hoveredModule.label}</strong>
              </motion.span>
            )}
          </div>
        </motion.div>

        {/* Right Animated Hexagonal Honeycomb */}
        <div className="lg:col-span-7 flex justify-center overflow-x-auto py-4">
          <div
            className="relative shrink-0 origin-center scale-[0.72] sm:scale-90 lg:scale-100"
            style={{ width: 4 * COL_STEP + 112, height: 4.5 * ROW_STEP + 10 }}
          >
            {/* Decorative Ghost Hexagons (Top & Bottom Center) */}
            {[0, 4].map((ghostRow) => (
              <motion.div
                key={`ghost-${ghostRow}`}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 0.25, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.35 }}
                style={{
                  position: 'absolute',
                  left: 2 * COL_STEP,
                  top: ghostRow * ROW_STEP,
                  width: 108,
                  height: 96,
                }}
              >
                <svg viewBox="0 0 100 88" className="h-full w-full">
                  <polygon
                    points={HEX_POINTS}
                    fill="#0a162b"
                    stroke="#1e293b"
                    strokeWidth="1.5"
                  />
                </svg>
              </motion.div>
            ))}

            {/* Center ERP Hub Hexagon */}
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, type: 'spring', stiffness: 180 }}
              style={{
                position: 'absolute',
                left: 2 * COL_STEP,
                top: 2 * ROW_STEP,
                width: 108,
                height: 96,
              }}
              className="z-10"
            >
              <Link href="/dashboard" className="group relative block h-full w-full">
                <motion.div
                  animate={{ scale: [1, 1.03, 1] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="h-full w-full"
                >
                  <svg viewBox="0 0 100 88" className="h-full w-full drop-shadow-[0_0_24px_rgba(56,189,248,0.28)]">
                    <polygon
                      points={HEX_POINTS}
                      fill="#f8fafc"
                      stroke="#bae6fd"
                      strokeWidth="2.5"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xl font-black tracking-wide text-[#0f172a]">
                    ERP
                  </span>
                </motion.div>
              </Link>
            </motion.div>

            {/* 16 Interactive Module Hexagons */}
            {MODULES.map((mod) => {
              const cat = getCategoryStyle(mod.category);
              const Icon = mod.icon;
              const isDimmed = activeCategory !== null && activeCategory !== mod.category;
              const isHighlighted = activeCategory === mod.category || hoveredModule?.id === mod.id;

              return (
                <motion.div
                  key={mod.id}
                  initial={{ opacity: 0, scale: 0.75 }}
                  animate={{
                    opacity: isDimmed ? 0.28 : 1,
                    scale: isHighlighted ? 1.06 : 1,
                  }}
                  transition={{
                    opacity: { duration: 0.25 },
                    scale: { type: 'spring', stiffness: 260, damping: 20 },
                    default: { duration: 0.4, delay: mod.delay },
                  }}
                  whileHover={{ scale: 1.08, y: -3, zIndex: 20 }}
                  onMouseEnter={() => setHoveredModule(mod)}
                  onMouseLeave={() => setHoveredModule(null)}
                  style={{
                    position: 'absolute',
                    left: mod.col * COL_STEP,
                    top: mod.row * ROW_STEP,
                    width: 108,
                    height: 96,
                    filter: isHighlighted ? `drop-shadow(0 0 12px ${cat.glow})` : undefined,
                  }}
                >
                  <Link href={mod.href} className="relative block h-full w-full">
                    <svg viewBox="0 0 100 88" className="h-full w-full">
                      <polygon
                        points={HEX_POINTS}
                        fill="#091326"
                        stroke={cat.stroke}
                        strokeWidth={isHighlighted ? '2.4' : '1.6'}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
                      <Icon className={`mb-1 h-4 w-4 ${cat.text}`} />
                      <span className="text-[10px] font-semibold leading-tight text-slate-100">
                        {mod.label}
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
