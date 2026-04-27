'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, ArrowLeft, Trophy, RotateCcw, CheckCircle2, XCircle, Zap, Users, Medal, Swords, Crown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { quizQuestions } from '@/lib/quiz-data';
import type { QuizResult, Profile } from '@/lib/types';

type Tab = 'quiz' | 'leaderboard' | '1v1';

interface LeaderEntry { profiles: Profile; best: number; total: number; attempts: number; }

export default function TriviaPage() {
  const router = useRouter();
  const supabase = createClient();
  const [tab, setTab] = useState<Tab>('quiz');
  const [started, setStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [finished, setFinished] = useState(false);
  const [pastResults, setPastResults] = useState<QuizResult[]>([]);
  const [questions] = useState(() => [...quizQuestions].sort(() => Math.random() - 0.5).slice(0, 10));
  const [leaderboard, setLeaderboard] = useState<LeaderEntry[]>([]);
  const [loadingLB, setLoadingLB] = useState(false);
  // 1v1 state
  const [mode1v1, setMode1v1] = useState(false);
  const [opponent, setOpponent] = useState<Profile | null>(null);
  const [opponentScore, setOpponentScore] = useState(0);
  const [finding, setFinding] = useState(false);
  const [battleResult, setBattleResult] = useState<'win' | 'lose' | 'tie' | null>(null);

  useEffect(() => { fetchResults(); }, []);

  const fetchResults = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from('quiz_results').select('*').eq('student_id', user.id).order('completed_at', { ascending: false }).limit(5);
    setPastResults(data || []);
  };

  const fetchLeaderboard = async () => {
    setLoadingLB(true);
    const { data } = await supabase.from('quiz_results').select('*, profiles(id, full_name, student_id, grade_section, avatar_url)').order('score', { ascending: false });
    if (data) {
      const map = new Map<string, LeaderEntry>();
      for (const r of data) {
        const p = r.profiles as unknown as Profile;
        if (!p) continue;
        const existing = map.get(p.id);
        if (!existing || r.score > existing.best) {
          map.set(p.id, { profiles: p, best: r.score, total: r.total_questions, attempts: existing ? existing.attempts + 1 : 1 });
        } else {
          map.set(p.id, { ...existing, attempts: existing.attempts + 1 });
        }
      }
      const sorted = Array.from(map.values()).sort((a, b) => b.best - a.best);
      setLeaderboard(sorted);
    }
    setLoadingLB(false);
  };

  const find1v1Opponent = async () => {
    setFinding(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    // Get all students except current user
    const { data: students } = await supabase.from('profiles').select('*').eq('role', 'student').neq('id', user.id);
    if (!students || students.length === 0) {
      setFinding(false);
      alert('No other students found in the system yet!');
      return;
    }
    // Pick random opponent
    const opp = students[Math.floor(Math.random() * students.length)];
    setOpponent(opp);
    // Get opponent's best score
    const { data: oppResults } = await supabase.from('quiz_results').select('score').eq('student_id', opp.id).order('score', { ascending: false }).limit(1);
    setOpponentScore(oppResults?.[0]?.score || 0);
    setMode1v1(true);
    setStarted(true);
    setFinding(false);
  };

  const handleAnswer = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    if (idx === questions[currentQ].correctAnswer) setScore(s => s + 1);
  };

  const nextQuestion = async () => {
    if (currentQ + 1 >= questions.length) {
      setFinished(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('quiz_results').insert({ student_id: user.id, score, total_questions: questions.length });
        fetchResults();
      }
      if (mode1v1) {
        if (score > opponentScore) setBattleResult('win');
        else if (score < opponentScore) setBattleResult('lose');
        else setBattleResult('tie');
      }
      return;
    }
    setCurrentQ(q => q + 1);
    setSelected(null);
    setAnswered(false);
  };

  const restart = () => {
    setStarted(false); setCurrentQ(0); setScore(0); setSelected(null);
    setAnswered(false); setFinished(false); setMode1v1(false);
    setOpponent(null); setBattleResult(null);
  };

  const confettiColors = ['#14b8a6', '#6366f1', '#f59e0b', '#ef4444', '#22c55e', '#ec4899'];
  const medalColors = ['text-amber-400', 'text-slate-300', 'text-amber-600'];

  // ---- QUIZ IN PROGRESS ----
  if (started && !finished) {
    const q = questions[currentQ];
    const progress = ((currentQ + 1) / questions.length) * 100;
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        {mode1v1 && opponent && (
          <div className="flex items-center justify-center gap-4 glass-card-static p-3">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center text-white text-[10px] font-bold">Y</div>
              <span className="text-teal-400 font-medium">You</span>
            </div>
            <Swords className="w-4 h-4 text-slate-500" />
            <div className="flex items-center gap-2 text-sm">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-[10px] font-bold">
                {opponent.full_name[0]}
              </div>
              <span className="text-purple-400 font-medium">{opponent.full_name.split(' ')[0]}</span>
              <span className="text-xs text-slate-500">(Best: {opponentScore}/10)</span>
            </div>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400">Question {currentQ + 1} of {questions.length}</span>
          <span className="text-sm font-bold text-teal-400">Score: {score}</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-2">
          <motion.div animate={{ width: `${progress}%` }} className="h-2 rounded-full bg-gradient-to-r from-teal-500 to-indigo-500" />
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={currentQ} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="glass-card-static p-6">
            <h2 className="text-lg font-bold text-white mb-5">{q.question}</h2>
            <div className="space-y-3">
              {q.options.map((opt, idx) => {
                let cls = 'border-slate-700/30 text-slate-300 hover:border-slate-600/50 hover:bg-slate-700/20';
                if (answered) {
                  if (idx === q.correctAnswer) cls = 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300';
                  else if (idx === selected) cls = 'border-red-500/40 bg-red-500/10 text-red-300';
                  else cls = 'border-slate-700/30 text-slate-600';
                }
                return (
                  <button key={idx} onClick={() => handleAnswer(idx)} disabled={answered}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all flex items-center gap-3 ${cls}`}>
                    <span className="w-7 h-7 rounded-lg bg-slate-800/50 flex items-center justify-center text-xs shrink-0">
                      {answered && idx === q.correctAnswer ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> :
                       answered && idx === selected ? <XCircle className="w-4 h-4 text-red-400" /> :
                       String.fromCharCode(65 + idx)}
                    </span>{opt}
                  </button>
                );
              })}
            </div>
            {answered && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-3 rounded-lg bg-slate-800/50 text-xs text-slate-400">
                💡 {q.explanation}
              </motion.div>
            )}
            {answered && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 flex justify-end">
                <button onClick={nextQuestion} className="btn-primary"><span>{currentQ + 1 >= questions.length ? 'See Results' : 'Next Question'}</span></button>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // ---- FINISHED ----
  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    const isGreat = pct >= 70;
    return (
      <div className="max-w-2xl mx-auto">
        {isGreat && Array.from({ length: 30 }).map((_, i) => (
          <div key={i} className="confetti-piece" style={{ left: `${Math.random() * 100}%`, backgroundColor: confettiColors[i % confettiColors.length], animationDelay: `${Math.random() * 2}s`, animationDuration: `${2 + Math.random() * 2}s` }} />
        ))}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card-static p-8 text-center">
          {mode1v1 && opponent && battleResult && (
            <div className="mb-6">
              <div className="flex items-center justify-center gap-6 mb-4">
                <div className="text-center">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center text-white font-bold text-lg mx-auto mb-1">Y</div>
                  <p className="text-xs text-slate-400">You</p>
                  <p className="text-2xl font-extrabold text-teal-400">{score}</p>
                </div>
                <span className="text-slate-600 text-lg font-bold">VS</span>
                <div className="text-center">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg mx-auto mb-1">
                    {opponent.full_name[0]}
                  </div>
                  <p className="text-xs text-slate-400">{opponent.full_name.split(' ')[0]}</p>
                  <p className="text-2xl font-extrabold text-purple-400">{opponentScore}</p>
                </div>
              </div>
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold ${
                battleResult === 'win' ? 'bg-emerald-500/20 text-emerald-400' :
                battleResult === 'lose' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
              }`}>
                {battleResult === 'win' && <><Crown className="w-4 h-4" /> You Win!</>}
                {battleResult === 'lose' && <><XCircle className="w-4 h-4" /> You Lose</>}
                {battleResult === 'tie' && <><Swords className="w-4 h-4" /> It&apos;s a Tie!</>}
              </div>
            </div>
          )}
          {!mode1v1 && (
            <>
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${isGreat ? 'bg-emerald-500/20' : 'bg-amber-500/20'}`}>
                <Trophy className={`w-10 h-10 ${isGreat ? 'text-emerald-400' : 'text-amber-400'}`} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Quiz Complete!</h2>
              <p className="text-4xl font-extrabold gradient-text mb-2">{score}/{questions.length}</p>
              <p className="text-slate-400 text-sm mb-6">{isGreat ? 'Excellent! You really know your health facts!' : 'Good effort! Keep learning about health and wellness.'}</p>
            </>
          )}
          <div className="w-full bg-slate-800 rounded-full h-3 mb-6">
            <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, delay: 0.3 }}
              className={`h-3 rounded-full ${isGreat ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : 'bg-gradient-to-r from-amber-500 to-orange-400'}`} />
          </div>
          <div className="flex gap-3 justify-center">
            <button onClick={restart} className="btn-secondary flex items-center gap-2"><RotateCcw className="w-4 h-4" />Try Again</button>
            <button onClick={() => router.push('/dashboard')} className="btn-primary"><span>Dashboard</span></button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ---- HOME (not started) ----
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <button onClick={() => router.back()} className="p-2 rounded-lg hover:bg-slate-700/30 transition text-slate-400"><ArrowLeft className="w-5 h-5" /></button>
        <div><h1 className="text-2xl font-bold text-white">Health Trivia Quiz</h1><p className="text-sm text-slate-400">Test your health and first aid knowledge</p></div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { key: 'quiz' as Tab, label: 'Quiz', icon: Brain },
          { key: 'leaderboard' as Tab, label: 'Leaderboard', icon: Trophy },
          { key: '1v1' as Tab, label: '1v1 Battle', icon: Swords },
        ].map(t => (
          <button key={t.key} onClick={() => { setTab(t.key); if (t.key === 'leaderboard') fetchLeaderboard(); }}
            className={`tab-btn flex items-center gap-1.5 ${tab === t.key ? 'active' : ''}`}>
            <t.icon className="w-4 h-4" />{t.label}
          </button>
        ))}
      </div>

      {/* Quiz Tab */}
      {tab === 'quiz' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card-static p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-4">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Ready to Test Your Knowledge?</h2>
          <p className="text-slate-400 text-sm mb-6">10 random questions about health, first aid, nutrition, and wellness.</p>
          <button onClick={() => setStarted(true)} className="btn-primary px-8 py-3 text-base flex items-center gap-2 mx-auto">
            <span>Start Quiz</span><Zap className="w-4 h-4 relative z-10" />
          </button>
          {pastResults.length > 0 && (
            <div className="mt-6 text-left">
              <h3 className="font-semibold text-slate-200 text-sm mb-3 flex items-center gap-2"><Trophy className="w-4 h-4 text-amber-400" />Your Recent Results</h3>
              <div className="space-y-2">
                {pastResults.map(r => (
                  <div key={r.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/30 border border-slate-700/20">
                    <span className="text-sm text-slate-300">{new Date(r.completed_at).toLocaleDateString()}</span>
                    <span className={`text-sm font-bold ${r.score >= 7 ? 'text-emerald-400' : r.score >= 5 ? 'text-amber-400' : 'text-red-400'}`}>{r.score}/{r.total_questions}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Leaderboard Tab */}
      {tab === 'leaderboard' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card-static overflow-hidden">
          <div className="p-5 border-b border-slate-700/30">
            <h2 className="font-semibold text-white flex items-center gap-2"><Medal className="w-5 h-5 text-amber-400" />Top Scorers</h2>
            <p className="text-xs text-slate-500 mt-0.5">Based on best quiz scores</p>
          </div>
          {loadingLB ? (
            <div className="flex items-center justify-center py-12"><div className="w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full animate-spin" /></div>
          ) : leaderboard.length === 0 ? (
            <div className="text-center py-12 text-slate-500"><Trophy className="w-10 h-10 mx-auto mb-2 opacity-30" /><p className="text-sm">No scores yet. Be the first!</p></div>
          ) : (
            <div className="divide-y divide-slate-700/20">
              {leaderboard.map((entry, i) => (
                <div key={entry.profiles.id} className={`flex items-center gap-4 px-5 py-3.5 ${i < 3 ? 'bg-slate-800/20' : ''}`}>
                  <div className="w-8 text-center shrink-0">
                    {i < 3 ? <Crown className={`w-5 h-5 mx-auto ${medalColors[i]}`} /> : <span className="text-sm text-slate-500 font-medium">{i + 1}</span>}
                  </div>
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {entry.profiles.avatar_url ? (
                      <img src={entry.profiles.avatar_url} alt="" className="w-9 h-9 rounded-full object-cover border border-slate-700" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {entry.profiles.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-200 truncate">{entry.profiles.full_name}</p>
                      <p className="text-xs text-slate-500">{entry.profiles.grade_section} • {entry.attempts} attempt{entry.attempts > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-lg font-bold ${i === 0 ? 'text-amber-400' : 'text-teal-400'}`}>{entry.best}/{entry.total}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* 1v1 Tab */}
      {tab === '1v1' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card-static p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center mx-auto mb-4">
            <Swords className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">1v1 Battle Mode</h2>
          <p className="text-slate-400 text-sm mb-2">Challenge a random student!</p>
          <p className="text-slate-500 text-xs mb-6">You&apos;ll answer 10 questions and compete against their best score. Can you beat them?</p>
          <button onClick={find1v1Opponent} disabled={finding}
            className="px-8 py-3 text-base flex items-center gap-2 mx-auto text-white font-semibold rounded-xl transition-all disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #ef4444, #f97316)' }}>
            {finding ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Finding opponent...</>
            ) : (
              <><Users className="w-5 h-5" />Find Opponent</>
            )}
          </button>
        </motion.div>
      )}
    </div>
  );
}
