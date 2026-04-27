'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function login(prevState: unknown, formData: FormData) {
  const supabase = await createClient();

  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Please fill in all fields.' };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Show specific error for unconfirmed email
    if (error.message.includes('Email not confirmed')) {
      return { error: 'Your email is not confirmed yet. Please check your inbox or ask admin to confirm your account in Supabase Dashboard.' };
    }
    return { error: 'Invalid email or password. Please try again.' };
  }

  // Check role for redirect
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role === 'admin') {
      redirect('/admin');
    }
  }

  redirect('/dashboard');
}

export async function register(prevState: unknown, formData: FormData) {
  const supabase = await createClient();

  const full_name = formData.get('full_name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const grade_section = formData.get('grade_section') as string;

  if (!full_name || !email || !password || !grade_section) {
    return { error: 'Please fill in all fields.' };
  }

  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters.' };
  }

  // Auto-generate Student ID: STU-YYYYMMDD-XXXXX
  const now = new Date();
  const datePart = now.getFullYear().toString() +
    (now.getMonth() + 1).toString().padStart(2, '0') +
    now.getDate().toString().padStart(2, '0');
  const randomPart = Math.floor(10000 + Math.random() * 90000).toString();
  const student_id = `STU-${datePart}-${randomPart}`;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name,
        student_id,
        grade_section,
        role: 'student',
      },
    },
  });

  if (error) {
    if (error.message.includes('already registered')) {
      return { error: 'An account with this email already exists.' };
    }
    return { error: error.message };
  }

  // Check if email confirmation is required
  // When confirmation is ON, the user object exists but session is null
  if (data?.user && !data?.session) {
    return {
      success: 'Account created! Please check your email to confirm your account before logging in. Or ask your admin to disable email confirmation in Supabase.',
    };
  }

  redirect('/dashboard');
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
