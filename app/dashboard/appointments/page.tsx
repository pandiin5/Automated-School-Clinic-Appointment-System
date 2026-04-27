'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, ArrowLeft, Inbox } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import StatusBadge from '@/app/components/StatusBadge';
import LoadingSpinner from '@/app/components/LoadingSpinner';
import type { Appointment } from '@/lib/types';
import { format } from 'date-fns';

const tabs = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];

export default function AppointmentsPage() {
  const router = useRouter();
  const supabase = createClient();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from('appointments')
      .select('*')
      .eq('student_id', user.id)
      .order('appointment_date', { ascending: false });
    setAppointments(data || []);
    setLoading(false);
  };

  const cancelAppointment = async (id: string) => {
    await supabase.from('appointments').update({ status: 'cancelled' }).eq('id', id);
    fetchAppointments();
  };

  const filtered = activeTab === 'all' ? appointments : appointments.filter(a => a.status === activeTab);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-slate-700/30 transition text-slate-400"><ArrowLeft className="w-5 h-5" /></button>
        <div>
          <h1 className="text-2xl font-bold text-white">My Appointments</h1>
          <p className="text-sm text-slate-400">{appointments.length} total appointments</p>
        </div>
      </motion.div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`tab-btn whitespace-nowrap capitalize ${activeTab === tab ? 'active' : ''}`}>
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center py-16 text-center">
          <Inbox className="w-12 h-12 text-slate-600 mb-3" />
          <p className="text-slate-400 font-medium">No {activeTab === 'all' ? '' : activeTab} appointments</p>
          <p className="text-slate-500 text-sm mt-1">Book your first appointment to get started</p>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {filtered.map((apt, i) => (
            <motion.div key={apt.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-card p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-slate-100 text-sm truncate">{apt.reason}</h3>
                    <StatusBadge status={apt.status} />
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{format(new Date(apt.appointment_date), 'MMM d, yyyy')}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{apt.time_slot}</span>
                  </div>
                  {apt.symptoms && <p className="text-xs text-slate-500 mt-2">Symptoms: {apt.symptoms}</p>}
                  {apt.admin_notes && <p className="text-xs text-teal-400/70 mt-1">Staff notes: {apt.admin_notes}</p>}
                </div>
                {(apt.status === 'pending' || apt.status === 'confirmed') && (
                  <button onClick={() => cancelAppointment(apt.id)} className="btn-danger text-xs px-3 py-1.5 shrink-0">Cancel</button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
