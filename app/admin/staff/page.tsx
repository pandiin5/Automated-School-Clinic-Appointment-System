'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserCheck, UserPlus, Search, Clock, Trash2, CheckCircle2, XCircle, Stethoscope, Heart } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import LoadingSpinner from '@/app/components/LoadingSpinner';
import Modal from '@/app/components/Modal';
import type { ClinicStaff, StaffAttendance } from '@/lib/types';
import { format } from 'date-fns';

export default function AdminStaffPage() {
  const supabase = createClient();
  const [staff, setStaff] = useState<ClinicStaff[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<(StaffAttendance & { clinic_staff?: ClinicStaff })[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Add staff form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'doctor' | 'nurse'>('doctor');
  const [newSpec, setNewSpec] = useState('');
  const [addLoading, setAddLoading] = useState(false);

  // Check-in
  const [checkInStaffId, setCheckInStaffId] = useState('');
  const [checkInLoading, setCheckInLoading] = useState(false);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    const [{ data: staffData }, { data: attendanceData }] = await Promise.all([
      supabase.from('clinic_staff').select('*').eq('is_active', true).order('full_name'),
      supabase.from('staff_attendance')
        .select('*, clinic_staff(id, full_name, role, specialization)')
        .eq('check_in_date', format(new Date(), 'yyyy-MM-dd'))
        .order('check_in_time', { ascending: false }),
    ]);
    setStaff(staffData || []);
    setTodayAttendance(attendanceData || []);
    setLoading(false);
  };

  const addStaff = async () => {
    if (!newName.trim()) return;
    setAddLoading(true);
    await supabase.from('clinic_staff').insert({
      full_name: newName.trim(),
      role: newRole,
      specialization: newSpec.trim() || null,
    });
    setNewName('');
    setNewSpec('');
    setNewRole('doctor');
    setShowAddForm(false);
    setAddLoading(false);
    fetchAll();
  };

  const checkInStaff = async () => {
    if (!checkInStaffId) return;
    setCheckInLoading(true);
    const { error } = await supabase.from('staff_attendance').upsert({
      staff_id: checkInStaffId,
      check_in_date: format(new Date(), 'yyyy-MM-dd'),
      check_in_time: new Date().toISOString(),
      status: 'available',
    }, { onConflict: 'staff_id,check_in_date' });

    if (error) {
      console.error('Check-in error:', error.message);
    }

    setCheckInStaffId('');
    setCheckInLoading(false);
    fetchAll();
  };

  const markOffDuty = async (attendanceId: string) => {
    await supabase.from('staff_attendance').update({ status: 'off_duty' }).eq('id', attendanceId);
    fetchAll();
  };

  const removeAttendance = async (attendanceId: string) => {
    await supabase.from('staff_attendance').delete().eq('id', attendanceId);
    fetchAll();
  };

  const deactivateStaff = async (staffId: string) => {
    await supabase.from('clinic_staff').update({ is_active: false }).eq('id', staffId);
    fetchAll();
  };

  // Staff not yet checked in today
  const checkedInIds = todayAttendance.map(a => a.staff_id);
  const notCheckedIn = staff.filter(s => !checkedInIds.includes(s.id));
  const availableToday = todayAttendance.filter(a => a.status === 'available');

  const filteredStaff = staff.filter(s => {
    if (!search) return true;
    return s.full_name.toLowerCase().includes(search.toLowerCase()) ||
           s.role.toLowerCase().includes(search.toLowerCase());
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-white">Staff <span className="gradient-text">Management</span></h1>
        <p className="text-sm text-slate-400">Register staff and manage daily attendance</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">

        {/* Today's Attendance — Check In */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-2 space-y-5">

          {/* Check-in Card */}
          <div className="glass-card-static p-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center">
                <UserCheck className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-200">Staff Check-In</h2>
                <p className="text-xs text-slate-500">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
              </div>
            </div>

            {notCheckedIn.length === 0 && staff.length > 0 ? (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/15">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <p className="text-sm text-emerald-400">All registered staff are checked in!</p>
              </div>
            ) : staff.length === 0 ? (
              <p className="text-sm text-slate-500">No staff registered yet. Add staff first using the form on the right.</p>
            ) : (
              <div className="flex gap-3">
                <select
                  value={checkInStaffId}
                  onChange={e => setCheckInStaffId(e.target.value)}
                  className="input-field flex-1"
                >
                  <option value="">Select staff to check in...</option>
                  {notCheckedIn.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.role === 'doctor' ? '🩺 Dr.' : '💉 Nurse'} {s.full_name}
                      {s.specialization ? ` — ${s.specialization}` : ''}
                    </option>
                  ))}
                </select>
                <button
                  onClick={checkInStaff}
                  disabled={!checkInStaffId || checkInLoading}
                  className="btn-primary flex items-center gap-2 disabled:opacity-40 shrink-0"
                >
                  <span>{checkInLoading ? 'Checking in...' : 'Check In'}</span>
                  <UserCheck className="w-4 h-4 relative z-10" />
                </button>
              </div>
            )}
          </div>

          {/* Today's Available Staff */}
          <div className="glass-card-static p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-white" />
                </div>
                <h2 className="font-semibold text-slate-200">Available Today</h2>
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400">
                {availableToday.length} staff
              </span>
            </div>

            {todayAttendance.length === 0 ? (
              <div className="text-center py-6">
                <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-500">No staff checked in yet today</p>
              </div>
            ) : (
              <div className="space-y-2">
                {todayAttendance.map((att, i) => {
                  const s = att.clinic_staff;
                  return (
                    <motion.div
                      key={att.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-800/30 border border-slate-700/20"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center ${
                          att.status === 'available'
                            ? 'bg-gradient-to-br from-emerald-500 to-green-500'
                            : 'bg-gradient-to-br from-slate-600 to-slate-700'
                        }`}>
                          {s?.role === 'doctor'
                            ? <Stethoscope className="w-4 h-4 text-white" />
                            : <Heart className="w-4 h-4 text-white" />
                          }
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-200">
                            {s?.role === 'doctor' ? 'Dr.' : 'Nurse'} {s?.full_name}
                          </p>
                          <p className="text-xs text-slate-500">
                            Checked in: {format(new Date(att.check_in_time), 'h:mm a')}
                            {s?.specialization && ` • ${s.specialization}`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          att.status === 'available'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-slate-500/10 text-slate-400'
                        }`}>
                          {att.status === 'available' ? 'Available' : 'Off Duty'}
                        </span>
                        {att.status === 'available' && (
                          <button
                            onClick={() => markOffDuty(att.id)}
                            className="p-1.5 rounded-lg hover:bg-amber-500/10 transition text-slate-500 hover:text-amber-400"
                            title="Mark as Off Duty"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => removeAttendance(att.id)}
                          className="p-1.5 rounded-lg hover:bg-red-500/10 transition text-slate-500 hover:text-red-400"
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>

        {/* Staff Registry — Right sidebar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="space-y-5">
          {/* Add Staff */}
          <div className="glass-card-static p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                  <UserPlus className="w-4 h-4 text-white" />
                </div>
                <h2 className="font-semibold text-slate-200">Add Staff</h2>
              </div>
            </div>

            <AnimatePresence>
              {showAddForm ? (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-3 overflow-hidden">
                  <div>
                    <label className="input-label">Full Name</label>
                    <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Dr. Juan Dela Cruz" className="input-field" />
                  </div>
                  <div>
                    <label className="input-label">Role</label>
                    <select value={newRole} onChange={e => setNewRole(e.target.value as 'doctor' | 'nurse')} className="input-field">
                      <option value="doctor">Doctor</option>
                      <option value="nurse">Nurse</option>
                    </select>
                  </div>
                  <div>
                    <label className="input-label">Specialization (optional)</label>
                    <input value={newSpec} onChange={e => setNewSpec(e.target.value)} placeholder="e.g. Pediatrics" className="input-field" />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setShowAddForm(false)} className="btn-secondary flex-1">Cancel</button>
                    <button onClick={addStaff} disabled={!newName.trim() || addLoading} className="btn-primary flex-1 disabled:opacity-40">
                      <span>{addLoading ? 'Adding...' : 'Add'}</span>
                    </button>
                  </div>
                </motion.div>
              ) : (
                <button onClick={() => setShowAddForm(true)}
                  className="w-full py-3 rounded-xl border-2 border-dashed border-slate-700/50 text-sm text-slate-400 hover:border-indigo-500/30 hover:text-indigo-400 transition-all flex items-center justify-center gap-2">
                  <UserPlus className="w-4 h-4" /> Register New Staff
                </button>
              )}
            </AnimatePresence>
          </div>

          {/* Staff List */}
          <div className="glass-card-static p-5">
            <div className="flex items-center gap-2.5 mb-3">
              <h2 className="font-semibold text-slate-200 text-sm">Registered Staff ({staff.length})</h2>
            </div>

            {staff.length > 5 && (
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="input-field pl-8 py-2 text-xs" />
              </div>
            )}

            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {filteredStaff.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">No staff registered</p>
              ) : filteredStaff.map(s => (
                <div key={s.id} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800/20 border border-slate-700/10">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                      s.role === 'doctor'
                        ? 'bg-gradient-to-br from-teal-500/30 to-emerald-500/30'
                        : 'bg-gradient-to-br from-pink-500/30 to-rose-500/30'
                    }`}>
                      {s.role === 'doctor'
                        ? <Stethoscope className="w-3.5 h-3.5 text-teal-400" />
                        : <Heart className="w-3.5 h-3.5 text-pink-400" />
                      }
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-300 truncate">{s.full_name}</p>
                      <p className="text-[10px] text-slate-500 capitalize">{s.role}{s.specialization ? ` • ${s.specialization}` : ''}</p>
                    </div>
                  </div>
                  <button onClick={() => deactivateStaff(s.id)}
                    className="p-1 rounded hover:bg-red-500/10 transition text-slate-600 hover:text-red-400 shrink-0"
                    title="Remove staff">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
