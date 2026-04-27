'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Search, Filter, MessageSquare, UserCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import StatusBadge from '@/app/components/StatusBadge';
import LoadingSpinner from '@/app/components/LoadingSpinner';
import Modal from '@/app/components/Modal';
import type { Appointment } from '@/lib/types';
import { format } from 'date-fns';

const tabs = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];

export default function AdminAppointmentsPage() {
  const supabase = createClient();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [noteModal, setNoteModal] = useState<string | null>(null);
  const [adminNote, setAdminNote] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    const { data } = await supabase
      .from('appointments')
      .select('*, profiles(full_name, student_id, grade_section), clinic_staff(full_name, role)')
      .order('appointment_date', { ascending: false });
    setAppointments(data || []);
    setLoading(false);
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('appointments').update({ status }).eq('id', id);
    fetchAll();
  };

  const saveNote = async () => {
    if (!noteModal) return;
    await supabase.from('appointments').update({ admin_notes: adminNote }).eq('id', noteModal);
    setNoteModal(null);
    setAdminNote('');
    fetchAll();
  };

  const filtered = appointments
    .filter(a => activeTab === 'all' || a.status === activeTab)
    .filter(a => {
      if (!search) return true;
      const s = search.toLowerCase();
      const name = (a.profiles as any)?.full_name || '';
      return name.toLowerCase().includes(s) || a.reason.toLowerCase().includes(s);
    });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-white">Manage Appointments</h1>
        <p className="text-sm text-slate-400">{appointments.length} total appointments</p>
      </motion.div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`tab-btn whitespace-nowrap capitalize ${activeTab === tab ? 'active' : ''}`}>{tab}</button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search student or reason..." className="input-field pl-9 py-2 text-sm" />
        </div>
      </div>

      <div className="glass-card-static overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Date & Time</th>
                <th>Reason</th>
                <th>Staff</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-slate-500">No appointments found</td></tr>
              ) : filtered.map((apt) => (
                <tr key={apt.id}>
                  <td>
                    <p className="font-medium text-slate-200 text-sm">{(apt.profiles as any)?.full_name}</p>
                    <p className="text-xs text-slate-500">{(apt.profiles as any)?.student_id} • {(apt.profiles as any)?.grade_section}</p>
                  </td>
                  <td>
                    <div className="flex items-center gap-1 text-sm text-slate-300"><Calendar className="w-3.5 h-3.5 text-slate-500" />{format(new Date(apt.appointment_date), 'MMM d, yyyy')}</div>
                    <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5"><Clock className="w-3 h-3" />{apt.time_slot}</div>
                  </td>
                  <td>
                    <p className="text-sm text-slate-300">{apt.reason}</p>
                    {apt.symptoms && <p className="text-xs text-slate-500 mt-0.5">{apt.symptoms}</p>}
                  </td>
                  <td>
                    {(apt.clinic_staff as any)?.full_name ? (
                      <div className="flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-teal-400" />
                        <span className="text-xs text-slate-300">{(apt.clinic_staff as any)?.role === 'doctor' ? 'Dr.' : 'Nurse'} {(apt.clinic_staff as any)?.full_name}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-600">—</span>
                    )}
                  </td>
                  <td><StatusBadge status={apt.status} /></td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      {apt.status === 'pending' && (
                        <>
                          <button onClick={() => updateStatus(apt.id, 'confirmed')} className="px-2 py-1 rounded-lg text-xs font-medium bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition">Confirm</button>
                          <button onClick={() => updateStatus(apt.id, 'cancelled')} className="px-2 py-1 rounded-lg text-xs font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 transition">Cancel</button>
                        </>
                      )}
                      {apt.status === 'confirmed' && (
                        <button onClick={() => updateStatus(apt.id, 'completed')} className="px-2 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition">Complete</button>
                      )}
                      <button onClick={() => { setNoteModal(apt.id); setAdminNote(apt.admin_notes || ''); }}
                        className="p-1.5 rounded-lg hover:bg-slate-700/30 transition text-slate-400"><MessageSquare className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={!!noteModal} onClose={() => setNoteModal(null)} title="Staff Notes">
        <textarea value={adminNote} onChange={e => setAdminNote(e.target.value)} rows={4} placeholder="Add notes about this appointment..." className="input-field resize-none mb-4" />
        <div className="flex gap-3 justify-end">
          <button onClick={() => setNoteModal(null)} className="btn-secondary">Cancel</button>
          <button onClick={saveNote} className="btn-primary"><span>Save Note</span></button>
        </div>
      </Modal>
    </div>
  );
}
