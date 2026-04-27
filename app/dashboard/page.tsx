import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import DashboardClient from './DashboardClient';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  const today = new Date().toISOString().split('T')[0];

  const { data: upcomingAppointments } = await supabase
    .from('appointments')
    .select('*')
    .eq('student_id', user.id)
    .gte('appointment_date', today)
    .in('status', ['pending', 'confirmed'])
    .order('appointment_date', { ascending: true })
    .limit(3);

  const { data: recentClearances } = await supabase
    .from('medical_clearances')
    .select('*')
    .eq('student_id', user.id)
    .order('created_at', { ascending: false })
    .limit(3);

  const { count: totalAppointments } = await supabase
    .from('appointments')
    .select('*', { count: 'exact', head: true })
    .eq('student_id', user.id);

  const { count: pendingClearances } = await supabase
    .from('medical_clearances')
    .select('*', { count: 'exact', head: true })
    .eq('student_id', user.id)
    .eq('status', 'pending');

  const { data: quizResults } = await supabase
    .from('quiz_results')
    .select('*')
    .eq('student_id', user.id)
    .order('completed_at', { ascending: false })
    .limit(1);

  return (
    <DashboardClient
      profile={profile}
      upcomingAppointments={upcomingAppointments || []}
      recentClearances={recentClearances || []}
      totalAppointments={totalAppointments || 0}
      pendingClearances={pendingClearances || 0}
      lastQuiz={quizResults?.[0] || null}
    />
  );
}
