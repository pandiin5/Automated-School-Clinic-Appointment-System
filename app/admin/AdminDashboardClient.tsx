'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar, ShieldCheck, Users, Clock, ArrowRight, Stethoscope,
  CheckCircle2, XCircle, TrendingUp, Activity, MessageSquare,
  Eye, LayoutDashboard, ChevronRight, UserCheck, FileText
} from 'lucide-react';
import StatsCard from '@/app/components/StatsCard';
import StatusBadge from '@/app/components/StatusBadge';
import Modal from '@/app/components/Modal';
import { createClient } from '@/lib/supabase/client';
import type { Appointment, MedicalClearance } from '@/lib/types';
import { format, formatDistanceToNow } from 'date-fns';

interface Props {
  todayAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
  pendingClearances: number;
  totalStudents: number;
  recentAppointments: Appointment[];
  recentClearances: MedicalClearance[];
  availableStaffToday: number;
}

type ActivityItem = {
  id: string;
  type: 'appointment' | 'clearance';
  title: string;
  subtitle: string;
  status: string;
  createdAt: string;
  raw: Appointment | MedicalClearance;
};

function buildActivityFeed(appointments: Appointment[], clearances: MedicalClearance[]): ActivityItem[] {
  const items: ActivityItem[] = [];

  appointments.forEach(apt => {
    items.push({
      id: `apt-${apt.id}`,
      type: 'appointment',
      title: (apt.profiles as any)?.full_name || 'Student',
      subtitle: `${apt.reason} • ${format(new Date(apt.appointment_date), 'MMM d')}`,
      status: apt.status,
      createdAt: apt.created_at,
      raw: apt,
    });
  });

  clearances.forEach(cl => {
    items.push({
      id: `cl-${cl.id}`,
      type: 'clearance',
      title: (cl.profiles as any)?.full_name || 'Student',
      subtitle: `${cl.activity_type} clearance`,
      status: cl.status,
      createdAt: cl.created_at,
      raw: cl,
    });
  });

  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 8);
}

export default function AdminDashboardClient({
  todayAppointments, pendingAppointments, completedAppointments,
  pendingClearances, totalStudents, recentAppointments, recentClearances, availableStaffToday,
}: Props) {
  const router = useRouter();
  const supabase = createClient();
  const activityFeed = buildActivityFeed(recentAppointments, recentClearances);

  // Quick action states
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [noteModal, setNoteModal] = useState<{ id: string; type: 'appointment' | 'clearance' } | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [clearanceModal, setClearanceModal] = useState<{ id: string; action: 'approved' | 'denied' } | null>(null);
  const [remarks, setRemarks] = useState('');
  const [validUntil, setValidUntil] = useState('');

  const updateAppointmentStatus = async (id: string, status: string) => {
    setActionLoading(id);
    await supabase.from('appointments').update({ status }).eq('id', id);
    setActionLoading(null);
    router.refresh();
  };

  const saveNote = async () => {
    if (!noteModal) return;
    await supabase.from('appointments').update({ admin_notes: adminNote }).eq('id', noteModal.id);
    setNoteModal(null);
    setAdminNote('');
    router.refresh();
  };

  const handleClearanceAction = async () => {
    if (!clearanceModal) return;
    const { data: { user } } = await supabase.auth.getUser();
    const updateData: Record<string, unknown> = {
      status: clearanceModal.action,
      remarks: remarks || null,
      issued_by: user?.id,
      issued_at: new Date().toISOString(),
    };
    if (clearanceModal.action === 'approved' && validUntil) {
      updateData.valid_until = validUntil;
    }
    await supabase.from('medical_clearances').update(updateData).eq('id', clearanceModal.id);
    setClearanceModal(null);
    setRemarks('');
    setValidUntil('');
    router.refresh();
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                Admin <span className="gradient-text">Dashboard</span>
              </h1>
              <p className="text-slate-400 text-sm">Clinic operations overview</p>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Today</p>
          <p className="text-sm text-slate-300 font-medium">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
        </div>
      </motion.div>

      {/* Stats Overview Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <StatsCard icon={Calendar} label="Today's Visits" value={todayAppointments} color="bg-gradient-to-br from-teal-500 to-emerald-500" delay={0.1} />
        <StatsCard icon={Clock} label="Pending Appts" value={pendingAppointments} color="bg-gradient-to-br from-amber-500 to-orange-500" delay={0.15} />
        <StatsCard icon={CheckCircle2} label="Completed" value={completedAppointments} color="bg-gradient-to-br from-emerald-500 to-green-500" delay={0.2} />
        <StatsCard icon={ShieldCheck} label="Pending Clearances" value={pendingClearances} color="bg-gradient-to-br from-blue-500 to-indigo-500" delay={0.25} />
        <StatsCard icon={UserCheck} label="Staff Today" value={availableStaffToday} color="bg-gradient-to-br from-rose-500 to-pink-500" delay={0.3} />
        <StatsCard icon={Users} label="Total Students" value={totalStudents} color="bg-gradient-to-br from-purple-500 to-pink-500" delay={0.35} />
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">

        {/* Recent Activity Feed — 2 columns wide */}
        <motion.div variants={itemVariants} className="lg:col-span-2 glass-card-static p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center">
                <Activity className="w-4 h-4 text-white" />
              </div>
              <h2 className="font-semibold text-slate-200">Recent Activity</h2>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/admin/appointments" className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-teal-500/5 transition">
                View All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {activityFeed.length === 0 ? (
            <div className="text-center py-10">
              <Stethoscope className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No recent activity yet</p>
              <p className="text-slate-600 text-xs mt-1">Appointments and clearances will appear here</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {activityFeed.map((item, i) => {
                const isAppointment = item.type === 'appointment';
                const apt = isAppointment ? (item.raw as Appointment) : null;
                const cl = !isAppointment ? (item.raw as MedicalClearance) : null;

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-800/30 border border-slate-700/20 hover:border-slate-600/30 transition-all group"
                  >
                    {/* Type indicator */}
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      isAppointment
                        ? 'bg-gradient-to-br from-teal-500/20 to-emerald-500/20'
                        : 'bg-gradient-to-br from-blue-500/20 to-indigo-500/20'
                    }`}>
                      {isAppointment
                        ? <Calendar className="w-4 h-4 text-teal-400" />
                        : <ShieldCheck className="w-4 h-4 text-blue-400" />
                      }
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-medium text-slate-200 truncate">{item.title}</p>
                        <span className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                          isAppointment ? 'bg-teal-500/10 text-teal-400' : 'bg-indigo-500/10 text-indigo-400'
                        }`}>
                          {isAppointment ? 'Appt' : 'Clearance'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate">{item.subtitle}</p>
                    </div>

                    {/* Time */}
                    <div className="text-right shrink-0 hidden sm:block">
                      <p className="text-[10px] text-slate-600">
                        {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                      </p>
                    </div>

                    {/* Status */}
                    <StatusBadge status={item.status} />

                    {/* Quick Actions */}
                    <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      {isAppointment && apt && apt.status === 'pending' && (
                        <>
                          <button
                            onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}
                            disabled={actionLoading === apt.id}
                            className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition"
                            title="Confirm"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => updateAppointmentStatus(apt.id, 'cancelled')}
                            disabled={actionLoading === apt.id}
                            className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition"
                            title="Cancel"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      {isAppointment && apt && apt.status === 'confirmed' && (
                        <button
                          onClick={() => updateAppointmentStatus(apt.id, 'completed')}
                          disabled={actionLoading === apt.id}
                          className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition"
                          title="Complete"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {isAppointment && apt && (
                        <button
                          onClick={() => { setNoteModal({ id: apt.id, type: 'appointment' }); setAdminNote(apt.admin_notes || ''); }}
                          className="p-1.5 rounded-lg hover:bg-slate-700/30 transition text-slate-400"
                          title="Add Notes"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {!isAppointment && cl && cl.status === 'pending' && (
                        <>
                          <button
                            onClick={() => setClearanceModal({ id: cl.id, action: 'approved' })}
                            className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition"
                            title="Approve"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setClearanceModal({ id: cl.id, action: 'denied' })}
                            className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition"
                            title="Deny"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Right Sidebar */}
        <motion.div variants={itemVariants} className="space-y-6">
          {/* Quick Actions */}
          <div className="glass-card-static p-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <h2 className="font-semibold text-slate-200">Quick Actions</h2>
            </div>
            <div className="space-y-2.5">
              <Link href="/admin/appointments" className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 border border-slate-700/20 hover:border-teal-500/20 transition-all group">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200">Manage Appointments</p>
                  <p className="text-xs text-slate-500">Confirm, complete, or cancel</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-teal-400 transition" />
              </Link>
              <Link href="/admin/clearances" className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 border border-slate-700/20 hover:border-blue-500/20 transition-all group">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200">Manage Clearances</p>
                  <p className="text-xs text-slate-500">Approve or deny with remarks</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-blue-400 transition" />
              </Link>
              <Link href="/admin/staff" className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 border border-slate-700/20 hover:border-rose-500/20 transition-all group">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200">Staff Attendance</p>
                  <p className="text-xs text-slate-500">Check in doctors & nurses</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-rose-400 transition" />
              </Link>
              <Link href="/admin/records" className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/30 border border-slate-700/20 hover:border-purple-500/20 transition-all group">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-500 to-violet-500 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200">View Records</p>
                  <p className="text-xs text-slate-500">Completed appointments & clearances</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-purple-400 transition" />
              </Link>
            </div>
          </div>

          {/* Pending Attention */}
          <div className="glass-card-static p-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center">
                <Eye className="w-4 h-4 text-white" />
              </div>
              <h2 className="font-semibold text-slate-200">Needs Attention</h2>
            </div>
            <div className="space-y-3">
              {pendingAppointments > 0 && (
                <Link href="/admin/appointments" className="flex items-center justify-between p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 hover:border-amber-500/20 transition-all">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
                    <span className="text-sm text-slate-300">{pendingAppointments} pending appointment{pendingAppointments !== 1 ? 's' : ''}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                </Link>
              )}
              {pendingClearances > 0 && (
                <Link href="/admin/clearances" className="flex items-center justify-between p-3 rounded-xl bg-blue-500/5 border border-blue-500/10 hover:border-blue-500/20 transition-all">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" />
                    <span className="text-sm text-slate-300">{pendingClearances} pending clearance{pendingClearances !== 1 ? 's' : ''}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-blue-400" />
                </Link>
              )}
              {pendingAppointments === 0 && pendingClearances === 0 && (
                <div className="text-center py-4">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500/50 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">All caught up!</p>
                  <p className="text-xs text-slate-600">No pending items</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Note Modal */}
      <Modal isOpen={!!noteModal} onClose={() => setNoteModal(null)} title="Staff Notes">
        <textarea value={adminNote} onChange={e => setAdminNote(e.target.value)} rows={4} placeholder="Add notes about this appointment..." className="input-field resize-none mb-4" />
        <div className="flex gap-3 justify-end">
          <button onClick={() => setNoteModal(null)} className="btn-secondary">Cancel</button>
          <button onClick={saveNote} className="btn-primary"><span>Save Note</span></button>
        </div>
      </Modal>

      {/* Clearance Action Modal */}
      <Modal isOpen={!!clearanceModal} onClose={() => setClearanceModal(null)}
        title={clearanceModal?.action === 'approved' ? 'Approve Clearance' : 'Deny Clearance'}>
        <div className="space-y-4 mb-4">
          {clearanceModal?.action === 'approved' && (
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
          <button onClick={() => setClearanceModal(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleClearanceAction}
            className={clearanceModal?.action === 'approved' ? 'btn-primary' : 'btn-danger'}>
            <span>{clearanceModal?.action === 'approved' ? 'Approve' : 'Deny'}</span>
          </button>
        </div>
      </Modal>
    </motion.div>
  );
}
