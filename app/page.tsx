'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Stethoscope,
  Calendar,
  ShieldCheck,
  Brain,
  ArrowRight,
  Heart,
  Activity,
  Pill,
  Thermometer,
} from 'lucide-react';

const features = [
  {
    icon: Calendar,
    title: 'Easy Appointment Booking',
    desc: 'Schedule visits with the school clinic in seconds. Choose your preferred date, time slot, and describe your concern.',
    color: 'from-teal-500 to-emerald-500',
  },
  {
    icon: ShieldCheck,
    title: 'Medical Clearance',
    desc: 'Request clearance for sports, PE, field trips, and other physical activities — all digitally managed.',
    color: 'from-blue-500 to-indigo-500',
  },
  {
    icon: Brain,
    title: 'Health Trivia Quiz',
    desc: 'Test your health knowledge with interactive quizzes on first aid, hygiene, nutrition, and mental wellness.',
    color: 'from-purple-500 to-pink-500',
  },
];

const floatingIcons = [
  { icon: Heart, x: '10%', y: '20%', delay: 0, size: 28 },
  { icon: Activity, x: '80%', y: '15%', delay: 0.5, size: 24 },
  { icon: Pill, x: '15%', y: '70%', delay: 1, size: 22 },
  { icon: Thermometer, x: '85%', y: '65%', delay: 1.5, size: 26 },
  { icon: Stethoscope, x: '50%', y: '80%', delay: 2, size: 30 },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <header className="relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-indigo-500 flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">ClinicCare</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-secondary text-sm">
              Sign in
            </Link>
            <Link href="/register" className="btn-primary text-sm">
              <span>Get Started</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 relative">
        {/* Floating icons */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {floatingIcons.map(({ icon: Icon, x, y, delay, size }, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.08, y: [0, -15, 0] }}
              transition={{
                opacity: { duration: 1, delay },
                y: { duration: 4, repeat: Infinity, delay },
              }}
              className="absolute text-teal-400"
              style={{ left: x, top: y }}
            >
              <Icon size={size} />
            </motion.div>
          ))}
        </div>

        <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-sm font-medium mb-6">
              <Activity className="w-4 h-4" />
              Your Health, Our Priority
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-tight mb-6">
              School Clinic,{' '}
              <span className="gradient-text">Reimagined</span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              Book clinic appointments, manage medical clearances, and boost your health knowledge — all from one modern, intuitive platform.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register"
                className="btn-primary px-8 py-3 text-base flex items-center gap-2 group"
              >
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 relative z-10" />
              </Link>
              <Link href="/login" className="btn-secondary px-8 py-3 text-base">
                I have an account
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Features */}
        <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pb-24">
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 + i * 0.15 }}
                className="glass-card p-6 group"
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feat.color} flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}
                >
                  <feat.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-slate-100 mb-2">{feat.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="relative z-10 border-t border-slate-700/30 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-slate-500 text-sm">
              <Stethoscope className="w-4 h-4" />
              <span>ClinicCare © 2026</span>
            </div>
            <p className="text-sm text-slate-600">
              Automated School Clinic Appointment System
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
