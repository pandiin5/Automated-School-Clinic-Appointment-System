'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowLeft, Send, Inbox, CheckCircle2, XCircle, Clock, Users, UserPlus, UserCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import StatusBadge from '@/app/components/StatusBadge';
import LoadingSpinner from '@/app/components/LoadingSpinner';
import { ACTIVITY_TYPES } from '@/lib/constants';
import type { MedicalClearance, ClinicStaff } from '@/lib/types';
import { format } from 'date-fns';

export default function ClearancePage() {
  const router = useRouter();
  const supabase = createClient();
  const [clearances, setClearances] = useState<MedicalClearance[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [activityType, setActivityType] = useState('');
  const [requestReason, setRequestReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  // Bulk mode state
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkNames, setBulkNames] = useState('');
  // Staff availability
  const [availableStaff, setAvailableStaff] = useState<ClinicStaff[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [staffLoading, setStaffLoading] = useState(false);

  useEffect(() => { fetchClearances(); fetchTodayStaff(); }, []);

  const fetchClearances = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from('medical_clearances')
      .select('*, clinic_staff(full_name, role)')
      .eq('student_id', user.id)
      .order('created_at', { ascending: false });
    setClearances(data || []);
    setLoading(false);
  };

  const fetchTodayStaff = async () => {
    setStaffLoading(true);
    const today = format(new Date(), 'yyyy-MM-dd');
    const { data: attendance } = await supabase
      .from('staff_attendance')
      .select('staff_id, clinic_staff(id, full_name, role, specialization)')
      .eq('check_in_date', today)
      .eq('status', 'available');

    if (attendance && attendance.length > 0) {
      const staffList = attendance
        .filter(a => a.clinic_staff)
        .map(a => a.clinic_staff as unknown as ClinicStaff);
      setAvailableStaff(staffList);
    } else {
      setAvailableStaff([]);
    }
    setStaffLoading(false);
  };

  const handleSubmit = async () => {
    if (!activityType || !requestReason) return;
    setSubmitting(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const insertData: Record<string, unknown> = {
      student_id: user.id,
      activity_type: activityType,
      request_reason: requestReason,
      bulk_names: bulkMode && bulkNames.trim() ? bulkNames.trim() : null,
    };

    if (selectedStaffId) {
      insertData.assigned_staff_id = selectedStaffId;
    }

    await supabase.from('medical_clearances').insert(insertData);

    setSubmitting(false);
    setSuccess(true);
    setShowForm(false);
    setActivityType('');
    setRequestReason('');
    setBulkNames('');
    setBulkMode(false);
    setSelectedStaffId('');
    fetchClearances();
    setTimeout(() => setSuccess(false), 3000);
  };

  const nameCount = bulkNames.split('\n').filter(n => n.trim()).length;

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-slate-700/30 transition text-slate-400"><ArrowLeft className="w-5 h-5" /></button>
          <div>
            <h1 className="text-2xl font-bold text-white">Medical Clearances</h1>
            <p className="text-sm text-slate-400">Request clearance for physical activities</p>
          </div>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <span>{showForm ? 'Close' : 'New Request'}</span>
        </button>
      </motion.div>

      {success && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />Clearance request submitted successfully!{bulkMode && ' (Group request)'}
        </motion.div>
      )}

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card-static p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-200 text-sm">New Clearance Request</h2>
            {/* Bulk mode toggle */}
            <button onClick={() => setBulkMode(!bulkMode)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                bulkMode ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300' : 'border-slate-700/30 text-slate-400 hover:border-slate-600/50'
              }`}>
              <Users className="w-3.5 h-3.5" />
              {bulkMode ? 'Group Mode ON' : 'Group Request'}
            </button>
          </div>

          <div>
            <label className="input-label">Activity Type</label>
            <select value={activityType} onChange={e => setActivityType(e.target.value)} className="input-field">
              <option value="">Select activity...</option>
              {ACTIVITY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label className="input-label">Reason for Request</label>
            <textarea value={requestReason} onChange={e => setRequestReason(e.target.value)} rows={3} placeholder="Explain why you need this clearance..." className="input-field resize-none" />
          </div>

          {/* Staff Dropdown */}
          <div>
            <label className="input-label flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-teal-400" />
              Select Doctor / Nurse
            </label>
            {staffLoading ? (
              <p className="text-sm text-slate-500">Loading available staff...</p>
            ) : availableStaff.length === 0 ? (
              <div className="p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/15">
                <p className="text-xs text-amber-400">No staff available today — admin will assign later</p>
              </div>
            ) : (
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
            )}
          </div>

          {/* Bulk Names Dropbox */}
          {bulkMode && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2">
              <div className="p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/15">
                <label className="input-label flex items-center gap-1.5 text-indigo-300">
                  <UserPlus className="w-3.5 h-3.5" /> Student Names (one per line)
                </label>
                <p className="text-xs text-slate-500 mb-2">Enter the full names of all students who need clearance for this activity.</p>
                <textarea
                  value={bulkNames}
                  onChange={e => setBulkNames(e.target.value)}
                  rows={6}
                  placeholder={"Juan Dela Cruz\nMaria Santos\nJose Rizal\nAndrea Garcia"}
                  className="input-field resize-none font-mono text-sm"
                  style={{ borderColor: 'rgba(99,102,241,0.2)' }}
                />
                {nameCount > 0 && (
                  <p className="text-xs text-indigo-400 mt-2 flex items-center gap-1">
                    <Users className="w-3 h-3" /> {nameCount} student{nameCount > 1 ? 's' : ''} listed
                  </p>
                )}
              </div>
            </motion.div>
          )}

          <div className="flex justify-end">
            <button onClick={handleSubmit} disabled={!activityType || !requestReason || submitting || (bulkMode && !bulkNames.trim())}
              className="btn-primary flex items-center gap-2 disabled:opacity-40">
              <span>{submitting ? 'Submitting...' : bulkMode ? `Submit Group Request (${nameCount})` : 'Submit Request'}</span>
              <Send className="w-4 h-4 relative z-10" />
            </button>
          </div>
        </motion.div>
      )}

      {clearances.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-center">
          <Inbox className="w-12 h-12 text-slate-600 mb-3" />
          <p className="text-slate-400 font-medium">No clearance requests yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {clearances.map((cl, i) => (
            <motion.div key={cl.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-semibold text-slate-100 text-sm">{cl.activity_type}</h3>
                    <StatusBadge status={cl.status} />
                    {cl.bulk_names && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-semibold">
                        <Users className="w-3 h-3" /> Group
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mb-1">{cl.request_reason}</p>
                  {(cl.clinic_staff as any)?.full_name && (
                    <p className="text-xs text-teal-400/70 mb-1 flex items-center gap-1">
                      <UserCheck className="w-3 h-3" />
                      {(cl.clinic_staff as any)?.role === 'doctor' ? 'Dr.' : 'Nurse'} {(cl.clinic_staff as any)?.full_name}
                    </p>
                  )}
                  {cl.bulk_names && (
                    <details className="mt-2">
                      <summary className="text-xs text-indigo-400 cursor-pointer hover:text-indigo-300">
                        View group members ({cl.bulk_names.split('\n').filter(n => n.trim()).length} students)
                      </summary>
                      <div className="mt-1.5 p-2 rounded-lg bg-slate-800/40 text-xs text-slate-400 whitespace-pre-line">
                        {cl.bulk_names}
                      </div>
                    </details>
                  )}
                  <p className="text-xs text-slate-500 mt-1">{format(new Date(cl.created_at), 'MMM d, yyyy')}</p>
                  {cl.remarks && <p className="text-xs text-teal-400/70 mt-1">Remarks: {cl.remarks}</p>}
                  {cl.valid_until && <p className="text-xs text-emerald-400/70 mt-1">Valid until: {format(new Date(cl.valid_until), 'MMM d, yyyy')}</p>}
                </div>
                <div className="shrink-0">
                  {cl.status === 'approved' && <div className="flex items-center gap-1 text-emerald-400 text-xs"><CheckCircle2 className="w-4 h-4" />Cleared</div>}
                  {cl.status === 'denied' && <div className="flex items-center gap-1 text-red-400 text-xs"><XCircle className="w-4 h-4" />Denied</div>}
                  {cl.status === 'pending' && <div className="flex items-center gap-1 text-amber-400 text-xs"><Clock className="w-4 h-4" />Awaiting</div>}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
