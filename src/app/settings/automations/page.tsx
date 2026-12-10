'use client';

import React, { useEffect, useState } from 'react';
import { Bot, Play, ShieldCheck, Zap, Clock, CheckCircle2, ShieldAlert, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MotionButton, MotionCard, MotionTableRow, StaggerGrid, StaggerItem } from '@/components/MotionPrimitives';
import { api, ApiClientError } from '@/lib/api-client';

interface AutomationRule {
  id: string;
  code: string;
  name: string;
  description: string;
  triggerType: string;
  isEnabled: boolean;
  lastRunAt: string | null;
  lastResult: string | null;
  runCount: number;
}

interface AiAuditLog {
  id: string;
  actorUsername: string;
  actorRole: string;
  actionType: string;
  targetEntity: string;
  targetRef: string | null;
  summary: string;
  status: string;
  createdAt: string;
}

interface AlertRow {
  title: string;
  subtitle?: string;
  badge?: string;
}

export default function AutomationsConsolePage() {
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [logs, setLogs] = useState<AiAuditLog[]>([]);
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    api
      .get<{ rules: AutomationRule[]; auditLogs: AiAuditLog[] }>('/settings/automations')
      .then((res) => {
        if (res.data?.rules) setRules(res.data.rules);
        if (res.data?.auditLogs) setLogs(res.data.auditLogs);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (rule: AutomationRule) => {
    const nextEnabled = !rule.isEnabled;
    setErrorMsg('');
    setRules((prev) => prev.map((r) => (r.id === rule.id ? { ...r, isEnabled: nextEnabled } : r)));
    try {
      await api.post('/settings/automations/toggle', { id: rule.id, isEnabled: nextEnabled });
    } catch (err) {
      setRules((prev) => prev.map((r) => (r.id === rule.id ? { ...r, isEnabled: !nextEnabled } : r)));
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Only Super Admin can toggle rules.');
    }
  };

  const handleRunScan = async () => {
    setScanning(true);
    setErrorMsg('');
    try {
      const res = await api.post<{ rules: AutomationRule[]; auditLogs: AiAuditLog[]; scan: { alerts: AlertRow[] } }>(
        '/settings/automations/run-scan',
        {}
      );
      if (res.data) {
        if (res.data.rules) setRules(res.data.rules);
        if (res.data.auditLogs) setLogs(res.data.auditLogs);
        if (res.data.scan?.alerts) setAlerts(res.data.scan.alerts);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Watchdog scan failed.');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              AI Automation &amp; Security Audit Console
            </h1>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              RBAC + Human-in-the-Loop
            </span>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-[#0b63f6]" />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure proactive factory watchdogs, auto-voucher sync rules, and inspect every ERP execution audit log.
          </p>
        </div>

        <MotionButton
          onClick={handleRunScan}
          disabled={scanning}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b63f6] px-4 py-2 text-xs font-bold text-white shadow hover:bg-[#0952cc] disabled:opacity-50"
        >
          {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          <span>{scanning ? 'Running Scan...' : 'Run Automation Scan Now'}</span>
        </MotionButton>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <AnimatePresence>
        {alerts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 dark:border-blue-900/60 dark:bg-blue-950/20 space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#0b63f6]">
              <Zap className="h-4 w-4" />
              <span>Live Watchdog Alerts ({alerts.length})</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {alerts.map((a, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-blue-100 bg-white p-3 text-xs shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">{a.title}</span>
                    {a.badge && (
                      <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                        {a.badge}
                      </span>
                    )}
                  </div>
                  {a.subtitle && <p className="mt-1 text-[11px] text-slate-500">{a.subtitle}</p>}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rules.map((rule) => (
          <StaggerItem
            key={rule.id}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-[#0b63f6]" />
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">{rule.name}</h3>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {rule.triggerType}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">{rule.description}</p>
              </div>

              <MotionButton
                type="button"
                onClick={() => handleToggle(rule)}
                className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold transition ${
                  rule.isEnabled
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                }`}
              >
                {rule.isEnabled ? 'Enabled' : 'Paused'}
              </MotionButton>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[10px] text-slate-400 dark:border-slate-800">
              <span className="flex items-center gap-1 truncate">
                <Clock className="h-3 w-3" />
                {rule.lastResult ? `Last: ${rule.lastResult}` : 'Ready to run'}
              </span>
              <span className="font-mono font-semibold text-slate-500">Runs: {rule.runCount}</span>
            </div>
          </StaggerItem>
        ))}
      </StaggerGrid>

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-3 overflow-x-auto">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            System Execution &amp; Security Audit Trail ({logs.length})
          </h2>
        </div>

        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-[#d8e6f8] font-bold text-[#0f172a] dark:border-slate-800 dark:bg-slate-800 dark:text-white">
              <th className="py-2 px-3">Time</th>
              <th className="py-2 px-3">Actor &amp; Role</th>
              <th className="py-2 px-3">Action</th>
              <th className="py-2 px-3">Target</th>
              <th className="py-2 px-3">Summary</th>
              <th className="py-2 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-slate-400">
                  No actions recorded yet. Run a watchdog scan or create a transaction!
                </td>
              </tr>
            ) : (
              logs.map((log, idx) => (
                <MotionTableRow key={log.id} index={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                  <td className="py-2 px-3 font-mono text-[10px] text-slate-500">
                    {new Date(log.createdAt).toLocaleString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="py-2 px-3">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{log.actorUsername}</span>{' '}
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {log.actorRole}
                    </span>
                  </td>
                  <td className="py-2 px-3 font-mono font-bold text-[#0b63f6]">{log.actionType}</td>
                  <td className="py-2 px-3 font-mono text-slate-600">
                    {log.targetEntity} {log.targetRef ? `(${log.targetRef})` : ''}
                  </td>
                  <td className="py-2 px-3 text-slate-600 dark:text-slate-300">{log.summary}</td>
                  <td className="py-2 px-3 text-center">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold ${
                        log.status === 'Executed'
                          ? 'bg-emerald-100 text-emerald-700'
                          : log.status === 'Blocked'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {log.status === 'Executed' ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <ShieldAlert className="h-3 w-3" />
                      )}
                      {log.status}
                    </span>
                  </td>
                </MotionTableRow>
              ))
            )}
          </tbody>
        </table>
      </MotionCard>
    </div>
  );
}
