'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Search, CheckCircle2, XCircle, Clock, Users, UserCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import StatusBadge from '@/app/components/StatusBadge';
import LoadingSpinner from '@/app/components/LoadingSpinner';
import Modal from '@/app/components/Modal';
import type { MedicalClearance } from '@/lib/types';
import { format } from 'date-fns';

const tabs = ['all', 'pending', 'approved', 'denied'];

export default function AdminClearancesPage() {
  const supabase = createClient();
  const [clearances, setClearances] = useState<MedicalClearance[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [actionModal, setActionModal] = useState<{ id: string; action: 'approved' | 'denied' } | null>(null);
  const [remarks, setRemarks] = useState('');
  const [validUntil, setValidUntil] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    const { data } = await supabase
      .from('medical_clearances')
      .select('*, profiles!student_id(full_name, student_id, grade_section), clinic_staff(full_name, role)')
      .order('created_at', { ascending: false });
    setClearances(data || []);
    setLoading(false);
  };

  const handleAction = async () => {
    if (!actionModal) return;
    const { data: { user } } = await supabase.auth.getUser();
    const updateData: Record<string, unknown> = {
      status: actionModal.action,
      remarks: remarks || null,
      issued_by: user?.id,
      issued_at: new Date().toISOString(),
    };
    if (actionModal.action === 'approved' && validUntil) {
      updateData.valid_until = validUntil;
    }
    await supabase.from('medical_clearances').update(updateData).eq('id', actionModal.id);
    setActionModal(null);
    setRemarks('');
    setValidUntil('');
    fetchAll();
  };

  const filtered = clearances
    .filter(c => activeTab === 'all' || c.status === activeTab)
    .filter(c => {
      if (!search) return true;
      const s = search.toLowerCase();
      const name = (c.profiles as any)?.full_name || '';
      return name.toLowerCase().includes(s) || c.activity_type.toLowerCase().includes(s);
    });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-white">Manage Clearances</h1>
        <p className="text-sm text-slate-400">{clearances.length} total requests</p>
      </motion.div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`tab-btn whitespace-nowrap capitalize ${activeTab === tab ? 'active' : ''}`}>{tab}</button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search student or activity..." className="input-field pl-9 py-2 text-sm" />
        </div>
      </div>

      <div className="glass-card-static overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Activity</th>
                <th>Reason</th>
                <th>Date</th>
                <th>Staff</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8 text-slate-500">No clearance requests found</td></tr>
              ) : filtered.map((cl) => (
                <tr key={cl.id}>
                  <td>
                    <p className="font-medium text-slate-200 text-sm">{(cl.profiles as any)?.full_name}</p>
                    <p className="text-xs text-slate-500">{(cl.profiles as any)?.student_id}</p>
                  </td>
                  <td className="text-sm text-slate-300">
                    {cl.activity_type}
                    {cl.bulk_names && (
                      <span className="inline-flex items-center gap-1 ml-1.5 px-1.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-semibold">
                        <Users className="w-3 h-3" /> Group ({cl.bulk_names.split('\n').filter((n: string) => n.trim()).length})
                      </span>
                    )}
                  </td>
                  <td className="text-sm text-slate-400 max-w-[200px]">
                    <p className="truncate">{cl.request_reason}</p>
                    {cl.bulk_names && (
                      <details className="mt-1">
                        <summary className="text-xs text-indigo-400 cursor-pointer">View members</summary>
                        <div className="mt-1 p-1.5 rounded bg-slate-800/40 text-xs text-slate-400 whitespace-pre-line">{cl.bulk_names}</div>
                      </details>
                    )}
                  </td>
                  <td className="text-sm text-slate-400">{format(new Date(cl.created_at), 'MMM d, yyyy')}</td>
                  <td>
                    {(cl.clinic_staff as any)?.full_name ? (
                      <div className="flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-teal-400" />
                        <span className="text-xs text-slate-300">{(cl.clinic_staff as any)?.role === 'doctor' ? 'Dr.' : 'Nurse'} {(cl.clinic_staff as any)?.full_name}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-600">—</span>
                    )}
                  </td>
                  <td><StatusBadge status={cl.status} /></td>
                  <td>
                    {cl.status === 'pending' ? (
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => setActionModal({ id: cl.id, action: 'approved' })}
                          className="px-2 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />Approve
                        </button>
                        <button onClick={() => setActionModal({ id: cl.id, action: 'denied' })}
                          className="px-2 py-1 rounded-lg text-xs font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 transition flex items-center gap-1">
                          <XCircle className="w-3 h-3" />Deny
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={!!actionModal} onClose={() => setActionModal(null)}
        title={actionModal?.action === 'approved' ? 'Approve Clearance' : 'Deny Clearance'}>
        <div className="space-y-4 mb-4">
          {actionModal?.action === 'approved' && (
            <div>
              <label className="input-label">Valid Until</label>
              <input type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)} className="input-field" />
            </div>
          )}
          <div>
            <label className="input-label">Remarks (optional)</label>
            <textarea value={remarks} onChange={e => setRemarks(e.target.value)} rows={3} placeholder="Add remarks..." className="input-field resize-none" />
          </div>
        </div>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setActionModal(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleAction}
            className={actionModal?.action === 'approved' ? 'btn-primary' : 'btn-danger'}>
            <span>{actionModal?.action === 'approved' ? 'Approve' : 'Deny'}</span>
          </button>
        </div>
      </Modal>
    </div>
  );
}
