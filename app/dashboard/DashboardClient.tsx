'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Calendar,
  ShieldCheck,
  Brain,
  ArrowRight,
  Clock,
  Stethoscope,
  Trophy,
} from 'lucide-react';
import StatsCard from '@/app/components/StatsCard';
import StatusBadge from '@/app/components/StatusBadge';
import type { Profile, Appointment, MedicalClearance, QuizResult } from '@/lib/types';
import { format } from 'date-fns';

interface Props {
  profile: Profile | null;
  upcomingAppointments: Appointment[];
  recentClearances: MedicalClearance[];
  totalAppointments: number;
  pendingClearances: number;
  lastQuiz: QuizResult | null;
}

export default function DashboardClient({
  profile,
  upcomingAppointments,
  recentClearances,
  totalAppointments,
  pendingClearances,
  lastQuiz,
}: Props) {
  const quickActions = [
    {
      href: '/dashboard/book',
      icon: Calendar,
      title: 'Book Appointment',
      desc: 'Schedule a clinic visit',
      color: 'from-teal-500 to-emerald-500',
    },
    {
      href: '/dashboard/clearance',
      icon: ShieldCheck,
      title: 'Medical Clearance',
      desc: 'Request activity clearance',
      color: 'from-blue-500 to-indigo-500',
    },
    {
      href: '/dashboard/trivia',
      icon: Brain,
      title: 'Health Quiz',
      desc: 'Test your health knowledge',
      color: 'from-purple-500 to-pink-500',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Welcome back, <span className="gradient-text">{profile?.full_name?.split(' ')[0]}</span>
          </h1>
          <p className="text-slate-400 mt-1 text-sm">
            {profile?.grade_section} • ID: {profile?.student_id}
          </p>
        </div>
        <Link
          href="/dashboard/book"
          className="btn-primary flex items-center gap-2 w-fit"
        >
          <span>Book Appointment</span>
          <ArrowRight className="w-4 h-4 relative z-10" />
        </Link>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard
          icon={Stethoscope}
          label="Total Appointments"
          value={totalAppointments}
          color="bg-gradient-to-br from-teal-500 to-emerald-500"
          delay={0.1}
        />
        <StatsCard
          icon={ShieldCheck}
          label="Pending Clearances"
          value={pendingClearances}
          color="bg-gradient-to-br from-blue-500 to-indigo-500"
          delay={0.2}
        />
        <StatsCard
          icon={Trophy}
          label="Last Quiz Score"
          value={lastQuiz ? `${lastQuiz.score}/${lastQuiz.total_questions}` : 'No attempts'}
          color="bg-gradient-to-br from-purple-500 to-pink-500"
          delay={0.3}
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-slate-200 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {quickActions.map((item, i) => (
            <motion.div
              key={item.href}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.1 }}
            >
              <Link href={item.href} className="glass-card p-5 flex items-start gap-4 group block">
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center shrink-0 transition-transform group-hover:scale-110`}>
                  <item.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-100 text-sm">{item.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Upcoming Appointments & Recent Clearances */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Upcoming Appointments */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card-static p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-200 text-sm">Upcoming Appointments</h2>
            <Link href="/dashboard/appointments" className="text-xs text-teal-400 hover:text-teal-300">
              View all →
            </Link>
          </div>
          {upcomingAppointments.length === 0 ? (
            <div className="text-center py-6">
              <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-slate-500">No upcoming appointments</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-800/30 border border-slate-700/20"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{apt.reason}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {format(new Date(apt.appointment_date), 'MMM d, yyyy')} • {apt.time_slot}
                    </p>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Recent Clearances */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card-static p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-200 text-sm">Recent Clearances</h2>
            <Link href="/dashboard/clearance" className="text-xs text-teal-400 hover:text-teal-300">
              View all →
            </Link>
          </div>
          {recentClearances.length === 0 ? (
            <div className="text-center py-6">
              <ShieldCheck className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-slate-500">No clearance requests yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentClearances.map((cl) => (
                <div
                  key={cl.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-800/30 border border-slate-700/20"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{cl.activity_type}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {format(new Date(cl.created_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <StatusBadge status={cl.status} />
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
