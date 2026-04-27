'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Search, Calendar, Clock, Stethoscope, Heart, ShieldCheck, UserCheck, Filter } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import StatusBadge from '@/app/components/StatusBadge';
import LoadingSpinner from '@/app/components/LoadingSpinner';
import type { Appointment, MedicalClearance, ClinicStaff } from '@/lib/types';
import { format } from 'date-fns';

const tabs = ['all', 'appointments', 'clearances'];

export default function AdminRecordsPage() {
  const supabase = createClient();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [clearances, setClearances] = useState<MedicalClearance[]>([]);
  const [staff, setStaff] = useState<ClinicStaff[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [staffFilter, setStaffFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    const [{ data: aptData }, { data: clData }, { data: staffData }] = await Promise.all([
      supabase.from('appointments')
        .select('*, profiles(full_name, student_id, grade_section), clinic_staff(full_name, role)')
        .in('status', ['completed', 'cancelled'])
        .order('updated_at', { ascending: false }),
      supabase.from('medical_clearances')
        .select('*, profiles(full_name, student_id, grade_section), clinic_staff(full_name, role)')
        .in('status', ['approved', 'denied'])
        .order('created_at', { ascending: false }),
      supabase.from('clinic_staff').select('*').eq('is_active', true).order('full_name'),
    ]);
    setAppointments(aptData || []);
    setClearances(clData || []);
    setStaff(staffData || []);
    setLoading(false);
  };

  // Build combined records
  type RecordItem = {
    id: string;
    type: 'appointment' | 'clearance';
    studentName: string;
    studentId: string;
    detail: string;
    status: string;
    staffName: string | null;
    staffRole: string | null;
    date: string;
    staffId: string | null;
  };

  const records: RecordItem[] = [];

  if (activeTab === 'all' || activeTab === 'appointments') {
    appointments.forEach(apt => {
      records.push({
        id: `apt-${apt.id}`,
        type: 'appointment',
        studentName: (apt.profiles as any)?.full_name || 'Unknown',
        studentId: (apt.profiles as any)?.student_id || '',
        detail: `${apt.reason} — ${apt.time_slot}`,
        status: apt.status,
        staffName: (apt.clinic_staff as any)?.full_name || null,
        staffRole: (apt.clinic_staff as any)?.role || null,
        date: apt.appointment_date,
        staffId: apt.assigned_staff_id,
      });
    });
  }

  if (activeTab === 'all' || activeTab === 'clearances') {
    clearances.forEach(cl => {
      records.push({
        id: `cl-${cl.id}`,
        type: 'clearance',
        studentName: (cl.profiles as any)?.full_name || 'Unknown',
        studentId: (cl.profiles as any)?.student_id || '',
        detail: `${cl.activity_type}${cl.remarks ? ` — ${cl.remarks}` : ''}`,
        status: cl.status,
        staffName: (cl.clinic_staff as any)?.full_name || null,
        staffRole: (cl.clinic_staff as any)?.role || null,
        date: cl.created_at.split('T')[0],
        staffId: cl.assigned_staff_id,
      });
    });
  }

  // Apply filters
  const filtered = records
    .filter(r => {
      if (!search) return true;
      const s = search.toLowerCase();
      return r.studentName.toLowerCase().includes(s) || r.detail.toLowerCase().includes(s) || (r.staffName || '').toLowerCase().includes(s);
    })
    .filter(r => {
      if (!staffFilter) return true;
      return r.staffId === staffFilter;
    })
    .filter(r => {
      if (dateFrom && r.date < dateFrom) return false;
      if (dateTo && r.date > dateTo) return false;
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-white">Clinic <span className="gradient-text">Records</span></h1>
        <p className="text-sm text-slate-400">{filtered.length} completed records</p>
      </motion.div>

      {/* Filters Row */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="flex flex-col lg:flex-row gap-3 items-start lg:items-center justify-between">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`tab-btn whitespace-nowrap capitalize ${activeTab === tab ? 'active' : ''}`}>{tab}</button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="input-field pl-8 py-2 text-xs w-40" />
          </div>
          <select value={staffFilter} onChange={e => setStaffFilter(e.target.value)} className="input-field py-2 text-xs w-44">
            <option value="">All Staff</option>
            {staff.map(s => (
              <option key={s.id} value={s.id}>{s.role === 'doctor' ? 'Dr.' : 'Nurse'} {s.full_name}</option>
            ))}
          </select>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="input-field py-2 text-xs w-36" title="From date" />
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="input-field py-2 text-xs w-36" title="To date" />
        </div>
      </motion.div>

      {/* Records Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="glass-card-static overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Student</th>
                <th>Details</th>
                <th>Date</th>
                <th>Staff Assigned</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 text-slate-500">No records found</td></tr>
              ) : filtered.map((rec) => (
                <tr key={rec.id}>
                  <td>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      rec.type === 'appointment' ? 'bg-teal-500/10 text-teal-400' : 'bg-indigo-500/10 text-indigo-400'
                    }`}>
                      {rec.type === 'appointment'
                        ? <><Calendar className="w-3 h-3" /> Appt</>
                        : <><ShieldCheck className="w-3 h-3" /> Clearance</>
                      }
                    </span>
                  </td>
                  <td>
                    <p className="font-medium text-slate-200 text-sm">{rec.studentName}</p>
                    <p className="text-xs text-slate-500">{rec.studentId}</p>
                  </td>
                  <td>
                    <p className="text-sm text-slate-300 max-w-[200px] truncate">{rec.detail}</p>
                  </td>
                  <td className="text-sm text-slate-400">{format(new Date(rec.date), 'MMM d, yyyy')}</td>
                  <td>
                    {rec.staffName ? (
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                          rec.staffRole === 'doctor'
                            ? 'bg-teal-500/20'
                            : 'bg-pink-500/20'
                        }`}>
                          {rec.staffRole === 'doctor'
                            ? <Stethoscope className="w-3 h-3 text-teal-400" />
                            : <Heart className="w-3 h-3 text-pink-400" />
                          }
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-300">
                            {rec.staffRole === 'doctor' ? 'Dr.' : 'Nurse'} {rec.staffName}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-600">Not assigned</span>
                    )}
                  </td>
                  <td><StatusBadge status={rec.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
