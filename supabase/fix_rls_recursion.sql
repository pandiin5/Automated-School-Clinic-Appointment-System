-- =====================================================
-- FIX: Infinite recursion in RLS policies
-- + NEW: clinic_staff & staff_attendance tables
-- Run this in Supabase SQL Editor (safe to re-run)
-- =====================================================

-- Step 1: Create a SECURITY DEFINER function that checks admin role
-- This bypasses RLS so it won't cause recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Step 2: Drop ALL the problematic recursive policies
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Authenticated users can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can view all appointments" ON appointments;
DROP POLICY IF EXISTS "Admins can update all appointments" ON appointments;
DROP POLICY IF EXISTS "Admins can view all clearances" ON medical_clearances;
DROP POLICY IF EXISTS "Admins can update all clearances" ON medical_clearances;
DROP POLICY IF EXISTS "Admins can view all quiz results" ON quiz_results;
DROP POLICY IF EXISTS "Admins can view all challenges" ON quiz_challenges;

-- Step 3: Recreate policies using the safe is_admin() function

-- Profiles: let all authenticated users read profiles (needed for leaderboard, names, etc.)
CREATE POLICY "Authenticated users can view all profiles"
  ON profiles FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Appointments: admins can view and update all
CREATE POLICY "Admins can view all appointments"
  ON appointments FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admins can update all appointments"
  ON appointments FOR UPDATE
  USING (public.is_admin());

-- Medical clearances: admins can view and update all
CREATE POLICY "Admins can view all clearances"
  ON medical_clearances FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Admins can update all clearances"
  ON medical_clearances FOR UPDATE
  USING (public.is_admin());

-- Quiz results: let all authenticated users view (for leaderboard)
DROP POLICY IF EXISTS "Anyone can view all quiz results for leaderboard" ON quiz_results;
CREATE POLICY "Anyone can view all quiz results for leaderboard"
  ON quiz_results FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Quiz challenges: admins can view all
CREATE POLICY "Admins can view all challenges"
  ON quiz_challenges FOR SELECT
  USING (public.is_admin());


-- =====================================================
-- NEW TABLES: Clinic Staff & Attendance
-- =====================================================

-- 1. Clinic Staff — registered doctors & nurses
CREATE TABLE IF NOT EXISTS clinic_staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('doctor', 'nurse')),
  specialization TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Staff Attendance — daily check-in records
CREATE TABLE IF NOT EXISTS staff_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id UUID NOT NULL REFERENCES clinic_staff(id) ON DELETE CASCADE,
  check_in_date DATE NOT NULL DEFAULT CURRENT_DATE,
  check_in_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'off_duty')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(staff_id, check_in_date)
);

-- 3. Add assigned_staff_id to appointments & clearances
ALTER TABLE appointments
  ADD COLUMN IF NOT EXISTS assigned_staff_id UUID REFERENCES clinic_staff(id);

ALTER TABLE medical_clearances
  ADD COLUMN IF NOT EXISTS assigned_staff_id UUID REFERENCES clinic_staff(id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_staff_attendance_date ON staff_attendance(check_in_date);
CREATE INDEX IF NOT EXISTS idx_staff_attendance_staff ON staff_attendance(staff_id);
CREATE INDEX IF NOT EXISTS idx_appointments_staff ON appointments(assigned_staff_id);
CREATE INDEX IF NOT EXISTS idx_clearances_staff ON medical_clearances(assigned_staff_id);

-- =====================================================
-- RLS for clinic_staff & staff_attendance
-- =====================================================

ALTER TABLE clinic_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_attendance ENABLE ROW LEVEL SECURITY;

-- clinic_staff policies (drop first for re-run safety)
DROP POLICY IF EXISTS "Anyone authenticated can view staff" ON clinic_staff;
DROP POLICY IF EXISTS "Admins can insert staff" ON clinic_staff;
DROP POLICY IF EXISTS "Admins can update staff" ON clinic_staff;
DROP POLICY IF EXISTS "Admins can delete staff" ON clinic_staff;

-- All authenticated users can view staff (students need this for the dropdown)
CREATE POLICY "Anyone authenticated can view staff"
  ON clinic_staff FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Only admins can manage staff
CREATE POLICY "Admins can insert staff"
  ON clinic_staff FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update staff"
  ON clinic_staff FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admins can delete staff"
  ON clinic_staff FOR DELETE
  USING (public.is_admin());

-- staff_attendance policies (drop first for re-run safety)
DROP POLICY IF EXISTS "Anyone authenticated can view attendance" ON staff_attendance;
DROP POLICY IF EXISTS "Admins can insert attendance" ON staff_attendance;
DROP POLICY IF EXISTS "Admins can update attendance" ON staff_attendance;
DROP POLICY IF EXISTS "Admins can delete attendance" ON staff_attendance;

-- All authenticated users can view attendance (students need this for available staff)
CREATE POLICY "Anyone authenticated can view attendance"
  ON staff_attendance FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Only admins can manage attendance
CREATE POLICY "Admins can insert attendance"
  ON staff_attendance FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update attendance"
  ON staff_attendance FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admins can delete attendance"
  ON staff_attendance FOR DELETE
  USING (public.is_admin());
