-- =====================================================
-- School Clinic System - Migration V2
-- Run this AFTER the initial migration
-- Safe to re-run (uses IF NOT EXISTS / IF EXISTS)
-- =====================================================

-- Add bulk_names column to medical_clearances for group requests
ALTER TABLE medical_clearances 
ADD COLUMN IF NOT EXISTS bulk_names TEXT;

-- Quiz challenges table for 1v1 mode
CREATE TABLE IF NOT EXISTS quiz_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenger_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  opponent_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  challenger_score INTEGER DEFAULT 0,
  opponent_score INTEGER,
  questions JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'completed')),
  winner_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_challenges_challenger ON quiz_challenges(challenger_id);
CREATE INDEX IF NOT EXISTS idx_challenges_opponent ON quiz_challenges(opponent_id);
CREATE INDEX IF NOT EXISTS idx_challenges_status ON quiz_challenges(status);

-- RLS for quiz_challenges
ALTER TABLE quiz_challenges ENABLE ROW LEVEL SECURITY;

-- Drop existing policies first so this migration is re-runnable
DROP POLICY IF EXISTS "Users can view own challenges" ON quiz_challenges;
DROP POLICY IF EXISTS "Admins can view all challenges" ON quiz_challenges;
DROP POLICY IF EXISTS "Users can create challenges" ON quiz_challenges;
DROP POLICY IF EXISTS "Users can update own challenges" ON quiz_challenges;
DROP POLICY IF EXISTS "Anyone can view all quiz results for leaderboard" ON quiz_results;
DROP POLICY IF EXISTS "Authenticated users can view all profiles" ON profiles;

CREATE POLICY "Users can view own challenges"
  ON quiz_challenges FOR SELECT
  USING (challenger_id = auth.uid() OR opponent_id = auth.uid());

CREATE POLICY "Admins can view all challenges"
  ON quiz_challenges FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Users can create challenges"
  ON quiz_challenges FOR INSERT
  WITH CHECK (challenger_id = auth.uid());

CREATE POLICY "Users can update own challenges"
  ON quiz_challenges FOR UPDATE
  USING (challenger_id = auth.uid() OR opponent_id = auth.uid());

-- Allow all authenticated users to view all quiz_results (for leaderboard)
CREATE POLICY "Anyone can view all quiz results for leaderboard"
  ON quiz_results FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Allow all authenticated users to view all profiles (for leaderboard names)
CREATE POLICY "Authenticated users can view all profiles"
  ON profiles FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- =====================================================
-- Storage bucket for avatars (run this separately if needed)
-- Note: You may need to create the 'avatars' bucket manually
-- in Supabase Dashboard -> Storage -> New Bucket -> Name: avatars, Public: ON
-- =====================================================
