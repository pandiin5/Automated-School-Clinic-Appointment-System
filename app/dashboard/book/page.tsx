'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Calendar, Clock, FileText, AlertCircle, CheckCircle2, ArrowLeft, ChevronLeft, ChevronRight, UserCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TIME_SLOTS, APPOINTMENT_REASONS, SYMPTOM_OPTIONS } from '@/lib/constants';
import Modal from '@/app/components/Modal';
import type { ClinicStaff } from '@/lib/types';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, isBefore, startOfDay } from 'date-fns';

export default function BookAppointmentPage() {
  const router = useRouter();
  const supabase = createClient();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState(false);

  // Staff availability
  const [availableStaff, setAvailableStaff] = useState<(ClinicStaff & { attendance_status: string })[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [staffLoading, setStaffLoading] = useState(false);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const blanks = Array.from({ length: monthStart.getDay() }, (_, i) => i);

  // Fetch available staff when date changes
  useEffect(() => {
    if (selectedDate) {
      fetchAvailableStaff(selectedDate);
    } else {
      setAvailableStaff([]);
      setSelectedStaffId('');
    }
  }, [selectedDate]);

  const fetchAvailableStaff = async (date: Date) => {
    setStaffLoading(true);
    const dateStr = format(date, 'yyyy-MM-dd');
    const { data: attendance } = await supabase
      .from('staff_attendance')
      .select('staff_id, status, clinic_staff(id, full_name, role, specialization)')
      .eq('check_in_date', dateStr)
      .eq('status', 'available');

    if (attendance && attendance.length > 0) {
      const staffList = attendance
        .filter(a => a.clinic_staff)
        .map(a => ({
          ...(a.clinic_staff as unknown as ClinicStaff),
          attendance_status: a.status,
        }));
      setAvailableStaff(staffList);
    } else {
      setAvailableStaff([]);
    }
    setSelectedStaffId('');
    setStaffLoading(false);
  };

  const toggleSymptom = (s: string) => {
    setSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const canSubmit = selectedDate && selectedSlot && reason;

  const handleSubmit = async () => {
    if (!canSubmit || !selectedDate) return;
    setLoading(true);
    setError('');
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setError('Not authenticated'); setLoading(false); return; }

    const insertData: Record<string, unknown> = {
      student_id: user.id,
      appointment_date: format(selectedDate, 'yyyy-MM-dd'),
      time_slot: selectedSlot,
      reason,
      symptoms: symptoms.length > 0 ? symptoms.join(', ') : (notes || null),
    };

    if (selectedStaffId) {
      insertData.assigned_staff_id = selectedStaffId;
    }

    const { error: err } = await supabase.from('appointments').insert(insertData);

    if (err) { setError(err.message); setLoading(false); return; }
    setSuccess(true);
    setShowConfirm(false);
    setTimeout(() => router.push('/dashboard/appointments'), 2000);
  };

  const selectedStaffName = availableStaff.find(s => s.id === selectedStaffId)?.full_name;

  if (success) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
          <CheckCircle2 className="w-8 h-8 text-emerald-400" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Appointment Booked!</h2>
        <p className="text-slate-400 text-sm">{format(selectedDate!, 'MMMM d, yyyy')} at {selectedSlot}</p>
        {selectedStaffName && <p className="text-teal-400 text-xs mt-1">Assigned to: {selectedStaffName}</p>}
        <p className="text-slate-500 text-xs mt-2">Redirecting to your appointments...</p>
      </motion.div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-slate-700/30 transition text-slate-400"><ArrowLeft className="w-5 h-5" /></button>
        <div>
          <h1 className="text-2xl font-bold text-white">Book Appointment</h1>
          <p className="text-sm text-slate-400">Select a date, time, and reason for your visit</p>
        </div>
      </motion.div>

      {error && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}

      <div className="grid md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card-static p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-200 flex items-center gap-2 text-sm"><Calendar className="w-4 h-4 text-teal-400" />{format(currentMonth, 'MMMM yyyy')}</h2>
            <div className="flex gap-1">
              <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-1.5 rounded-lg hover:bg-slate-700/30 transition text-slate-400"><ChevronLeft className="w-4 h-4" /></button>
              <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-1.5 rounded-lg hover:bg-slate-700/30 transition text-slate-400"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => <div key={d} className="text-center text-xs font-medium text-slate-500 py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {blanks.map(b => <div key={`b-${b}`} />)}
            {daysInMonth.map(day => {
              const isPast = isBefore(day, startOfDay(new Date())) && !isToday(day);
              const isWknd = day.getDay() === 0 || day.getDay() === 6;
              const disabled = isPast || isWknd;
              const selected = selectedDate && isSameDay(day, selectedDate);
              return (
                <button key={day.toISOString()} onClick={() => !disabled && setSelectedDate(day)} disabled={disabled}
                  className={`aspect-square rounded-lg text-sm font-medium transition-all flex items-center justify-center
                    ${disabled ? 'text-slate-700 cursor-not-allowed' : 'text-slate-300 hover:bg-teal-500/10 hover:text-teal-400 cursor-pointer'}
                    ${selected ? 'bg-teal-500 text-white hover:bg-teal-600 hover:text-white' : ''}
                    ${isToday(day) && !selected ? 'ring-1 ring-teal-500/30' : ''}`}>
                  {format(day, 'd')}
                </button>
              );
            })}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card-static p-5">
          <h2 className="font-semibold text-slate-200 flex items-center gap-2 text-sm mb-4"><Clock className="w-4 h-4 text-teal-400" />Available Time Slots</h2>
          {!selectedDate ? <p className="text-sm text-slate-500 text-center py-8">Select a date first</p> : (
            <div className="grid grid-cols-2 gap-2">
              {TIME_SLOTS.map(slot => (
                <button key={slot} onClick={() => setSelectedSlot(slot)}
                  className={`px-3 py-2.5 rounded-lg text-xs font-medium transition-all border
                    ${selectedSlot === slot ? 'bg-teal-500/20 border-teal-500/40 text-teal-300' : 'border-slate-700/30 text-slate-400 hover:border-slate-600/50 hover:text-slate-300'}`}>
                  {slot}
                </button>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Available Staff Dropdown */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card-static p-5">
        <h2 className="font-semibold text-slate-200 flex items-center gap-2 text-sm mb-4">
          <UserCheck className="w-4 h-4 text-teal-400" />Available Doctor / Nurse
        </h2>
        {!selectedDate ? (
          <p className="text-sm text-slate-500">Select a date to see available staff</p>
        ) : staffLoading ? (
          <p className="text-sm text-slate-500">Loading available staff...</p>
        ) : availableStaff.length === 0 ? (
          <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/15">
            <p className="text-sm text-amber-400">No staff checked in for {format(selectedDate, 'MMMM d, yyyy')}</p>
            <p className="text-xs text-slate-500 mt-1">You can still book — staff will be assigned later by admin</p>
          </div>
        ) : (
          <div className="space-y-3">
            <select
              value={selectedStaffId}
              onChange={e => setSelectedStaffId(e.target.value)}
              className="input-field"
            >
              <option value="">Choose a doctor or nurse...</option>
              {availableStaff.map(staff => (
                <option key={staff.id} value={staff.id}>
                  {staff.role === 'doctor' ? 'Dr.' : 'Nurse'} {staff.full_name}
                  {staff.specialization ? ` — ${staff.specialization}` : ''}
                </option>
              ))}
            </select>
            {selectedStaffId && (
              <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2.5 p-3 rounded-lg bg-teal-500/5 border border-teal-500/15">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center">
                  <UserCheck className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-teal-300">
                    {availableStaff.find(s => s.id === selectedStaffId)?.role === 'doctor' ? 'Dr.' : 'Nurse'}{' '}
                    {availableStaff.find(s => s.id === selectedStaffId)?.full_name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {availableStaff.find(s => s.id === selectedStaffId)?.specialization || 'General'}
                  </p>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card-static p-5">
        <h2 className="font-semibold text-slate-200 flex items-center gap-2 text-sm mb-4"><FileText className="w-4 h-4 text-teal-400" />Reason for Visit</h2>
        <div className="space-y-4">
          <div>
            <label className="input-label">Select reason</label>
            <select value={reason} onChange={e => setReason(e.target.value)} className="input-field">
              <option value="">Choose a reason...</option>
              {APPOINTMENT_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">Symptoms (optional)</label>
            <div className="flex flex-wrap gap-2">
              {SYMPTOM_OPTIONS.map(s => (
                <button key={s} onClick={() => toggleSymptom(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border
                    ${symptoms.includes(s) ? 'bg-teal-500/20 border-teal-500/40 text-teal-300' : 'border-slate-700/30 text-slate-400 hover:border-slate-600/50'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="input-label">Additional notes (optional)</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Describe any other concerns..." className="input-field resize-none" />
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="flex justify-end">
        <button onClick={() => setShowConfirm(true)} disabled={!canSubmit} className="btn-primary px-6 py-3 flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
          <span>Confirm Booking</span><CheckCircle2 className="w-4 h-4 relative z-10" />
        </button>
      </motion.div>

      <Modal isOpen={showConfirm} onClose={() => setShowConfirm(false)} title="Confirm Appointment">
        <div className="space-y-3 mb-6">
          <div className="p-3 rounded-lg bg-slate-800/50"><p className="text-xs text-slate-500">Date</p><p className="text-sm text-slate-200 font-medium">{selectedDate && format(selectedDate, 'EEEE, MMMM d, yyyy')}</p></div>
          <div className="p-3 rounded-lg bg-slate-800/50"><p className="text-xs text-slate-500">Time</p><p className="text-sm text-slate-200 font-medium">{selectedSlot}</p></div>
          <div className="p-3 rounded-lg bg-slate-800/50"><p className="text-xs text-slate-500">Reason</p><p className="text-sm text-slate-200 font-medium">{reason}</p></div>
          {selectedStaffName && (
            <div className="p-3 rounded-lg bg-slate-800/50"><p className="text-xs text-slate-500">Assigned Staff</p><p className="text-sm text-teal-300 font-medium">{selectedStaffName}</p></div>
          )}
          {symptoms.length > 0 && <div className="p-3 rounded-lg bg-slate-800/50"><p className="text-xs text-slate-500">Symptoms</p><p className="text-sm text-slate-200">{symptoms.join(', ')}</p></div>}
        </div>
        <div className="flex gap-3 justify-end">
          <button onClick={() => setShowConfirm(false)} className="btn-secondary">Cancel</button>
          <button onClick={handleSubmit} disabled={loading} className="btn-primary flex items-center gap-2"><span>{loading ? 'Booking...' : 'Book Now'}</span></button>
        </div>
      </Modal>
    </div>
  );
}
