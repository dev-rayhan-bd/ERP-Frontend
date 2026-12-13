'use client';

import React, { useEffect, useState } from 'react';
import { Briefcase, Plus, Mail, Phone } from 'lucide-react';
import { MotionButton, MotionCard, MotionTableRow, AnimatedModal } from '@/components/MotionPrimitives';
import { api } from '@/lib/api-client';

export default function BuyingAgentPage() {
  const [agents, setAgents] = useState([
    {
      id: '1',
      name: 'EuroTex Sourcing Ltd.',
      agentType: 'Foreign',
      contactPerson: 'Mr. Jean Pierre',
      mobile: '+33 6 12 34 56',
      email: 'jean@eurotex.com',
      commissionPct: 3.5,
      status: 'Active',
    },
    {
      id: '2',
      name: 'Bengal Apparel Partners',
      agentType: 'Local',
      contactPerson: 'S. K. Mahmud',
      mobile: '+880 1711 000000',
      email: 'mahmud@bengalapparel.bd',
      commissionPct: 2.0,
      status: 'Active',
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [agentType, setAgentType] = useState('Local');
  const [contactPerson, setContactPerson] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    api
      .get<Array<{
        id: string;
        name: string;
        agentType: string;
        contactPerson?: string;
        phone?: string;
        email?: string;
        commissionPct: number;
        isActive: boolean;
      }>>('/merchandising/buying-agents?limit=100')
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setAgents(
            res.data.map((a) => ({
              id: a.id,
              name: a.name,
              agentType: a.agentType,
              contactPerson: a.contactPerson || '-',
              mobile: a.phone || '-',
              email: a.email || '-',
              commissionPct: a.commissionPct,
              status: a.isActive ? 'Active' : 'Inactive',
            }))
          );
        }
      })
      .catch(() => undefined);
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const tempId = Date.now().toString();
    setAgents([
      ...agents,
      {
        id: tempId,
        name,
        agentType,
        contactPerson,
        mobile,
        email,
        commissionPct: 2.5,
        status: 'Active',
      },
    ]);
    const payload = {
      name,
      agentType,
      contactPerson,
      phone: mobile,
      email,
      commissionPct: 2.5,
    };
    setName('');
    setIsModalOpen(false);

    await api
      .post<{ id: string }>('/merchandising/buying-agents', payload)
      .then((res) => {
        if (res.data?.id) {
          setAgents((prev) => prev.map((a) => (a.id === tempId ? { ...a, id: res.data.id } : a)));
        }
      })
      .catch(() => undefined);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Buying Agent Setup</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage local liaison offices, buying houses, and foreign agents.</p>
        </div>
        <MotionButton
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add Buying Agent</span>
        </MotionButton>
      </div>

      <MotionCard className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <th className="py-2.5 px-3">SL</th>
              <th className="py-2.5 px-3">Agent Name</th>
              <th className="py-2.5 px-3 text-center">Type</th>
              <th className="py-2.5 px-3">Contact Person</th>
              <th className="py-2.5 px-3">Mobile & Email</th>
              <th className="py-2.5 px-3 text-right">Commission %</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {agents.map((a, idx) => (
              <MotionTableRow key={a.id} index={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">{a.name}</td>
                <td className="py-2.5 px-3 text-center">
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      a.agentType === 'Foreign'
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300'
                        : 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    }`}
                  >
                    {a.agentType}
                  </span>
                </td>
                <td className="py-2.5 px-3">{a.contactPerson}</td>
                <td className="py-2.5 px-3 text-slate-500">
                  <div>{a.mobile}</div>
                  <div className="text-[11px] text-blue-600">{a.email}</div>
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold">{a.commissionPct}%</td>
                <td className="py-2.5 px-3 text-center">
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {a.status}
                  </span>
                </td>
              </MotionTableRow>
            ))}
          </tbody>
        </table>
      </MotionCard>

      <AnimatedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidthClass="max-w-md">
          <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white border-b pb-2">Add Buying Agent</h3>
            <form onSubmit={handleAdd} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-medium">Agent Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Global Sourcing"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium">Agent Type</label>
                <select
                  value={agentType}
                  onChange={(e) => setAgentType(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                >
                  <option value="Local">Local (Bangladesh)</option>
                  <option value="Foreign">Foreign (Overseas Liaison)</option>
                </select>
              </div>
              <div>
                <label className="block font-medium">Contact Person</label>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium">Phone Number</label>
                  <input
                    type="text"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-medium">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded border px-3 py-1.5 dark:bg-slate-800"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <MotionButton type="button" onClick={() => setIsModalOpen(false)} className="rounded border px-3 py-1.5">
                  Cancel
                </MotionButton>
                <MotionButton type="submit" className="rounded bg-blue-600 px-3 py-1.5 font-bold text-white">
                  Save Agent
                </MotionButton>
              </div>
            </form>
          </div>
      </AnimatedModal>
    </div>
  );
}
