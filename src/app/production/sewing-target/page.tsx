'use client';

import React, { useEffect, useState } from 'react';
import { Plus, X, Shirt } from 'lucide-react';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api } from '@/lib/api-client';

export default function SewingTargetClient() {
  const [lines, setLines] = useState([
    {
      lineNo: 'Line-01',
      styleNo: 'PU0481UOAY17',
      smv: 6.5,
      operators: 28,
      helpers: 6,
      ironMen: 2,
      targetEffi: 68.0,
      hourlyTarget: 175,
      dayTarget: 1400,
    },
    {
      lineNo: 'Line-02',
      styleNo: '1702-12',
      smv: 5.2,
      operators: 26,
      helpers: 4,
      ironMen: 2,
      targetEffi: 70.0,
      hourlyTarget: 210,
      dayTarget: 1680,
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [lineNo, setLineNo] = useState('Line-03');
  const [styleNo, setStyleNo] = useState('PU0481UOAY17');
  const [smv, setSmv] = useState(6.0);
  const [operators, setOperators] = useState(25);
  const [helpers, setHelpers] = useState(5);
  const [ironMen, setIronMen] = useState(2);
  const [targetEffi, setTargetEffi] = useState(65.0);

  // IE Hourly Target formula: (Operators * 60 * Target Effi %) / SMV
  const calculatedHourlyTarget = Math.round((operators * 60 * (targetEffi / 100)) / smv);
  const calculatedDayTarget = calculatedHourlyTarget * 8;

  useEffect(() => {
    api
      .get<Array<{
        line?: { lineNumber: string };
        purchaseOrder?: { style?: { styleNo: string; smv?: number } };
        operatorsCount: number;
        helpersCount: number;
        ironMenCount: number;
        targetEfficiencyPct: number;
        hourlyTarget: number;
        totalDailyTarget: number;
      }>>('/production/sewing-targets?limit=50')
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setLines(
            res.data.map((t) => ({
              lineNo: t.line?.lineNumber || 'Line-01',
              styleNo: t.purchaseOrder?.style?.styleNo || '-',
              smv: Number(t.purchaseOrder?.style?.smv || 5.0),
              operators: t.operatorsCount,
              helpers: t.helpersCount,
              ironMen: t.ironMenCount,
              targetEffi: t.targetEfficiencyPct,
              hourlyTarget: t.hourlyTarget,
              dayTarget: t.totalDailyTarget,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const handleAddLineTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const newLine = {
      lineNo,
      styleNo,
      smv: Number(smv),
      operators: Number(operators),
      helpers: Number(helpers),
      ironMen: Number(ironMen),
      targetEffi: Number(targetEffi),
      hourlyTarget: calculatedHourlyTarget,
      dayTarget: calculatedDayTarget,
    };
    setLines([...lines, newLine]);
    setIsModalOpen(false);
    api
      .post('/production/sewing-targets', {
        lineNumber: lineNo,
        styleNo,
        operatorsCount: Number(operators),
        helpersCount: Number(helpers),
        ironMenCount: Number(ironMen),
        targetEfficiencyPct: Number(targetEffi),
        hourlyTarget: calculatedHourlyTarget,
        totalDailyTarget: calculatedDayTarget,
      })
      .catch(() => {});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Daily Sewing Target & Manpower Set</h1>
          <p className="text-xs text-slate-500">
            Industrial Engineering line balancing: Style SMV, Operators, Helpers, Iron Men, and Hourly Target formulas.
          </p>
        </div>
        <MotionButton
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center space-x-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Set Daily Target</span>
        </MotionButton>
      </div>

      <MotionCard className="rounded-xl border border-slate-200 bg-white shadow-sm p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
              <tr>
                <th className="py-2.5 px-3">Line No</th>
                <th className="py-2.5 px-3">Style No</th>
                <th className="py-2.5 px-3 text-center">SMV</th>
                <th className="py-2.5 px-3 text-center">Operators</th>
                <th className="py-2.5 px-3 text-center">Helpers</th>
                <th className="py-2.5 px-3 text-center">Iron Men</th>
                <th className="py-2.5 px-3 text-center">Target Effi %</th>
                <th className="py-2.5 px-3 text-right">Hourly Target</th>
                <th className="py-2.5 px-3 text-right">Day Target (8h)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lines.map((l, idx) => (
                <MotionTableRow key={idx} index={idx} className="hover:bg-slate-50/50">
                  <td className="py-2.5 px-3 font-mono font-bold text-blue-600">{l.lineNo}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-800">{l.styleNo}</td>
                  <td className="py-2.5 px-3 text-center font-bold">{l.smv.toFixed(2)} min</td>
                  <td className="py-2.5 px-3 text-center font-semibold">{l.operators}</td>
                  <td className="py-2.5 px-3 text-center font-semibold">{l.helpers}</td>
                  <td className="py-2.5 px-3 text-center font-semibold">{l.ironMen}</td>
                  <td className="py-2.5 px-3 text-center font-bold text-emerald-600">{l.targetEffi.toFixed(1)}%</td>
                  <td className="py-2.5 px-3 text-right font-bold text-amber-500">{l.hourlyTarget} Pcs</td>
                  <td className="py-2.5 px-3 text-right font-black text-slate-900">{l.dayTarget.toLocaleString()} Pcs</td>
                </MotionTableRow>
              ))}
            </tbody>
          </table>
        </div>
      </MotionCard>

      <AnimatedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-md">
          <div className="w-full rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Configure Line Manpower & Target</h3>
              <MotionButton onClick={() => setIsModalOpen(false)} className="rounded p-1 text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </MotionButton>
            </div>
            <form onSubmit={handleAddLineTarget} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Sewing Line</label>
                  <input
                    type="text"
                    value={lineNo}
                    onChange={(e) => setLineNo(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Style No</label>
                  <input
                    type="text"
                    value={styleNo}
                    onChange={(e) => setStyleNo(e.target.value)}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-mono font-bold"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Style SMV (Minutes)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={smv}
                    onChange={(e) => setSmv(Number(e.target.value))}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Efficiency %</label>
                  <input
                    type="number"
                    step="0.5"
                    value={targetEffi}
                    onChange={(e) => setTargetEffi(Number(e.target.value))}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-bold text-emerald-600"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Operators (OP)</label>
                  <input
                    type="number"
                    value={operators}
                    onChange={(e) => setOperators(Number(e.target.value))}
                    className="w-full h-8 rounded border border-slate-300 px-3 font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Helpers (HP)</label>
                  <input
                    type="number"
                    value={helpers}
                    onChange={(e) => setHelpers(Number(e.target.value))}
                    className="w-full h-8 rounded border border-slate-300 px-3"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Iron Men (IM)</label>
                  <input
                    type="number"
                    value={ironMen}
                    onChange={(e) => setIronMen(Number(e.target.value))}
                    className="w-full h-8 rounded border border-slate-300 px-3"
                    required
                  />
                </div>
              </div>

              {/* Live Formula Display */}
              <div className="p-3 rounded bg-blue-50 border border-blue-200">
                <span className="text-[10px] font-bold text-blue-700 uppercase block">IE Target Calculation</span>
                <div className="text-xs font-semibold text-blue-900 mt-1">
                  Hourly Target: <span className="font-bold text-amber-600">{calculatedHourlyTarget} Pcs/Hr</span> | Day Target: <span className="font-bold text-emerald-600">{calculatedDayTarget} Pcs</span>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
                <MotionButton
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </MotionButton>
                <MotionButton
                  type="submit"
                  className="rounded bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-blue-700"
                >
                  Confirm Target
                </MotionButton>
              </div>
            </form>
          </div>
      </AnimatedModal>
    </div>
  );
}
