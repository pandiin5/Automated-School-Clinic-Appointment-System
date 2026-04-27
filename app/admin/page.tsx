import { createClient } from '@/lib/supabase/server';
import AdminDashboardClient from './AdminDashboardClient';
import { format } from 'date-fns';

export default async function AdminPage() {
  const supabase = await createClient();
  const today = new Date().toISOString().split('T')[0];

  const [
    { count: todayAppointments },
    { count: pendingAppointments },
    { count: completedAppointments },
    { count: pendingClearances },
    { count: totalStudents },
    { data: recentAppointments },
    { data: recentClearances },
    { count: availableStaffToday },
  ] = await Promise.all([
    supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('appointment_date', today),
    supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
    supabase.from('medical_clearances').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student'),
    supabase.from('appointments').select('*, profiles(full_name, student_id, grade_section)').order('created_at', { ascending: false }).limit(5),
    supabase.from('medical_clearances').select('*, profiles!student_id(full_name, student_id, grade_section)').order('created_at', { ascending: false }).limit(5),
    supabase.from('staff_attendance').select('*', { count: 'exact', head: true }).eq('check_in_date', today).eq('status', 'available'),
  ]);

  return (
    <AdminDashboardClient
      todayAppointments={todayAppointments || 0}
      pendingAppointments={pendingAppointments || 0}
      completedAppointments={completedAppointments || 0}
      pendingClearances={pendingClearances || 0}
      totalStudents={totalStudents || 0}
      recentAppointments={recentAppointments || []}
      recentClearances={recentClearances || []}
      availableStaffToday={availableStaffToday || 0}
    />
  );
}
