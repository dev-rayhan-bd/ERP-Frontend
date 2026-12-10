'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Loader2 } from 'lucide-react';

export function ErpRouteBar({ isNavigating }: { isNavigating: boolean }) {
  return (
    <AnimatePresence>
      {isNavigating && (
        <>
          <motion.div
            key="erp-route-progress"
            initial={{ scaleX: 0.08, opacity: 1 }}
            animate={{ scaleX: 0.85, opacity: 1 }}
            exit={{ scaleX: 1, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left' }}
            className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-gradient-to-r from-[#0b63f6] via-cyan-400 to-indigo-600 shadow-[0_0_10px_rgba(11,99,246,0.5)]"
          />
          <motion.div
            key="erp-route-pill"
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="fixed top-3 right-1/2 translate-x-1/2 z-50 flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/95 px-3.5 py-1.5 text-[11px] font-semibold text-[#0b63f6] shadow-lg backdrop-blur-md dark:border-blue-900/60 dark:bg-slate-900/95 dark:text-blue-400"
          >
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>Loading module...</span>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function ErpPageLoader({
  title = 'Loading ERP Workspace...',
  subtitle = 'Fetching live garments manufacturing records',
  variant = 'table',
}: {
  title?: string;
  subtitle?: string;
  variant?: 'dashboard' | 'table' | 'pipeline';
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Top Animated Brand Loader Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ scale: [1, 1.07, 1], rotate: [0, 4, -4, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0b63f6] to-[#083576] text-white shadow-md shadow-blue-500/20"
          >
            <Layers className="h-5 w-5" />
          </motion.div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h2>
              <div className="flex items-center gap-1">
                {[0, 1, 2].map((dot) => (
                  <motion.span
                    key={dot}
                    animate={{ opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
                    transition={{ repeat: Infinity, duration: 0.9, delay: dot * 0.16 }}
                    className="h-1.5 w-1.5 rounded-full bg-[#0b63f6]"
                  />
                ))}
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
        </div>

        <div className="erp-shimmer h-8 w-36 rounded-lg" />
      </div>

      {/* KPI Skeleton Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: idx * 0.05 }}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-2.5"
          >
            <div className="erp-shimmer h-3 w-24 rounded" />
            <div className="erp-shimmer h-6 w-20 rounded" />
            <div className="erp-shimmer h-2.5 w-32 rounded" />
          </motion.div>
        ))}
      </div>

      {/* Main Content Skeleton */}
      {variant === 'dashboard' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex items-center justify-between">
              <div className="erp-shimmer h-4 w-48 rounded" />
              <div className="erp-shimmer h-4 w-24 rounded" />
            </div>
            <div className="flex items-end gap-3 h-48 pt-4">
              {[42, 76, 58, 88, 65, 92, 54, 70, 82, 48].map((h, i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.55, 0.95, 0.55] }}
                  transition={{ repeat: Infinity, duration: 1.4, delay: i * 0.08 }}
                  style={{ height: `${h}%` }}
                  className="flex-1 rounded-t-md bg-gradient-to-t from-blue-100 to-blue-200 dark:from-slate-800 dark:to-slate-700"
                />
              ))}
            </div>
          </div>
          <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="erp-shimmer h-4 w-36 rounded" />
            {[0, 1, 2, 3, 4].map((r) => (
              <div key={r} className="erp-shimmer h-9 w-full rounded-lg" />
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40 flex items-center justify-between">
            <div className="erp-shimmer h-4 w-44 rounded" />
            <div className="erp-shimmer h-4 w-28 rounded" />
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {[0, 1, 2, 3, 4, 5].map((row) => (
              <motion.div
                key={row}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: row * 0.04 }}
                className="grid grid-cols-5 gap-4 px-4 py-3.5"
              >
                <div className="erp-shimmer h-3.5 w-24 rounded" />
                <div className="erp-shimmer h-3.5 w-32 rounded" />
                <div className="erp-shimmer h-3.5 w-20 rounded" />
                <div className="erp-shimmer h-3.5 w-28 rounded" />
                <div className="erp-shimmer h-5 w-16 rounded-full justify-self-end" />
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export function ErpInlineLoader({ label = 'Syncing database...' }: { label?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center justify-center gap-2.5 py-10 text-xs font-semibold text-slate-500 dark:text-slate-400"
    >
      <Loader2 className="h-4 w-4 animate-spin text-[#0b63f6]" />
      <span>{label}</span>
    </motion.div>
  );
}
