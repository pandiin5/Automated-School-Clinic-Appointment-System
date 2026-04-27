'use client';

import { useState } from 'react';

import { useActionState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Shield, Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';

async function adminLogin(prevState: unknown, formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  if (!email || !password) return { error: 'Please fill in all fields.' };

  const { createBrowserClient } = await import('@supabase/ssr');
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.message.includes('Email not confirmed')) {
      return { error: 'Email not confirmed. Contact the system administrator.' };
    }
    return { error: 'Invalid admin credentials.' };
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Authentication failed.' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    await supabase.auth.signOut();
    return { error: 'Access denied. This login is for clinic staff only.' };
  }

  return { success: true };
}

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState(adminLogin, null);
  const [showPassword, setShowPassword] = useState(false);

  if ((state as any)?.success) {
    if (typeof window !== 'undefined') {
      window.location.href = '/admin';
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <span className="text-2xl font-bold text-white block leading-tight">ClinicCare</span>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">Admin Portal</span>
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Staff Login</h1>
          <p className="text-slate-400 text-sm">Authorized clinic personnel only</p>
        </div>

        <div className="glass-card-static p-6 sm:p-8" style={{ borderColor: 'rgba(99,102,241,0.2)' }}>
          {state?.error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
            >
              {state.error}
            </motion.div>
          )}

          <form action={action} className="space-y-4">
            <div>
              <label htmlFor="email" className="input-label">Admin Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input id="email" name="email" type="email" required placeholder="admin@clinic.edu" className="input-field pl-10" />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="input-label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input id="password" name="password" type={showPassword ? 'text' : 'password'} required placeholder="••••••••" className="input-field pl-10 pr-10" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={pending}
              className="w-full py-3 flex items-center justify-center gap-2 disabled:opacity-50 text-white font-semibold rounded-xl transition-all"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
              <span>{pending ? 'Signing in...' : 'Sign In as Admin'}</span>
              {!pending && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-700/30">
            <p className="text-center text-sm text-slate-500">
              Student?{' '}
              <Link href="/login" className="text-teal-400 hover:text-teal-300 font-medium">Sign in here</Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
