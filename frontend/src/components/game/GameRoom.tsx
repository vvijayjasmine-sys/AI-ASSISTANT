import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { api } from '../../services/api';
import { useWorkspace } from '../../context/WorkspaceContext';
import {
  Gamepad2,
  Trophy,
  Flame,
  RotateCcw,
  Timer,
  Zap,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  Star,
  Award,
  Volume2,
  VolumeX,
  Play,
  Heart,
  Lightbulb,
  Check,
  X
} from 'lucide-react';

type GameMode = 'memory' | 'math' | 'words' | 'quiz' | 'reaction';

export default function GameRoom() {
  const { addToast } = useWorkspace();
  const [activeGame, setActiveGame] = useState<GameMode>('memory');
  const [stats, setStats] = useState<Record<string, any>>({});
  const [totalPoints, setTotalPoints] = useState<number>(240);

  const loadStats = async () => {
    try {
      const res = await api.getGameStats();
      if (res && res.stats) {
        setStats(res.stats);
      }
    } catch {
      // Fallback
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const triggerWin = async (gameType: string, score: number, streak = 0, timeSec = 0) => {
    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 }
      });
    } catch {}

    setTotalPoints(prev => prev + score);

    try {
      const res = await api.submitGameScore(gameType, score, streak, timeSec);
      if (res && res.is_new_high) {
        addToast({
          title: '🎉 New High Score!',
          message: `You scored ${score} pts in ${gameType.toUpperCase()}!`,
          type: 'success'
        });
      }
      loadStats();
    } catch {}
  };

  return (
    <div className="view-container">
      {/* Top Banner & Stats Overview */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(99, 102, 241, 0.1), var(--bg-card))',
          border: '1px solid var(--border-light)',
          borderRadius: '1.5rem',
          padding: '1.75rem 2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.25rem',
          marginBottom: '1.5rem',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '1.1rem',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 20px rgba(16, 185, 129, 0.2)'
            }}
          >
            <Gamepad2 size={28} color="#10B981" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>Cognitive Break Room</h2>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  color: '#10B981',
                  padding: '0.15rem 0.5rem',
                  borderRadius: '1rem'
                }}
              >
                ● 5 Brain Refreshers
              </span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>
              Recharge your mental energy with quick 2-minute brain sharpening challenges.
            </p>
          </div>
        </div>

        {/* Global Wellness Points Stats */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div
            style={{
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-light)',
              borderRadius: '0.85rem',
              padding: '0.6rem 1.1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem'
            }}
          >
            <Trophy size={18} color="#F59E0B" />
            <div>
              <div style={{ color: 'var(--text-dim)', fontSize: '0.7rem', fontWeight: 600 }}>Total Recharge Pts</div>
              <strong style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>{totalPoints} pts</strong>
            </div>
          </div>

          <div
            style={{
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-light)',
              borderRadius: '0.85rem',
              padding: '0.6rem 1.1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem'
            }}
          >
            <Zap size={18} color="#06B6D4" />
            <div>
              <div style={{ color: 'var(--text-dim)', fontSize: '0.7rem', fontWeight: 600 }}>Focus Status</div>
              <strong style={{ color: '#10B981', fontSize: '0.95rem' }}>100% Sharpened</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Game Selector Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[
          { id: 'memory', label: '💬 ChatVJ Memory Match', color: '#6366F1' },
          { id: 'math', label: '⚡ Mental Math Blitz', color: '#06B6D4' },
          { id: 'words', label: '🔤 Word Anagram', color: '#EC4899' },
          { id: 'quiz', label: '💡 Quick AI Trivia', color: '#3B82F6' },
          { id: 'reaction', label: '🎯 Reaction Reflex', color: '#10B981' }
        ].map(g => (
          <button
            key={g.id}
            onClick={() => setActiveGame(g.id as GameMode)}
            style={{
              padding: '0.6rem 1.15rem',
              borderRadius: '0.85rem',
              fontSize: '0.875rem',
              fontWeight: 700,
              border: '1px solid var(--border-light)',
              backgroundColor: activeGame === g.id ? 'var(--primary)' : 'var(--bg-card)',
              color: activeGame === g.id ? 'white' : 'var(--text-muted)',
              cursor: 'pointer',
              boxShadow: activeGame === g.id ? '0 4px 12px var(--primary-glow)' : 'var(--shadow-xs)',
              transition: 'all 0.15s ease'
            }}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Active Game Container */}
      <div
        style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          borderRadius: '1.5rem',
          padding: '2rem',
          boxShadow: 'var(--shadow-sm)',
          maxWidth: '780px',
          margin: '0 auto',
          width: '100%',
          position: 'relative'
        }}
      >
        {activeGame === 'memory' && (
          <MemoryMatchGame
            onWin={score => triggerWin('memory', score)}
            onSwitchGame={game => setActiveGame(game)}
          />
        )}
        {activeGame === 'math' && (
          <MentalMathGame onWin={(score, streak) => triggerWin('math', score, streak)} />
        )}
        {activeGame === 'words' && (
          <WordAnagramGame onWin={score => triggerWin('words', score)} />
        )}
        {activeGame === 'quiz' && (
          <QuickTriviaGame onWin={score => triggerWin('quiz', score)} />
        )}
        {activeGame === 'reaction' && (
          <ReactionReflexGame onWin={ms => triggerWin('reaction', ms)} />
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   1. UPGRADED CHATVJ MEMORY MATCH GAME (WITH CHATVJ ICONS & QUICK MODES)
========================================================================= */

interface CardItem {
  id: number;
  type: string;
  label: string;
  isChatVJ?: boolean;
  flipped: boolean;
  matched: boolean;
}

const CHATVJ_CARD_TYPE = 'chatvj';

function MemoryMatchGame({
  onWin,
  onSwitchGame
}: {
  onWin: (score: number) => void;
  onSwitchGame: (game: GameMode) => void;
}) {
  // Difficulty levels: 4 cards (2 pairs - Quick Blitz), 8 cards (4 pairs), 16 cards (8 pairs)
  const [difficulty, setDifficulty] = useState<'quick' | 'medium' | 'full'>('quick');
  const [cards, setCards] = useState<CardItem[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [isChatVJMatched, setIsChatVJMatched] = useState(false);
  const timerRef = useRef<any>(null);

  const initGame = (mode = difficulty) => {
    setDifficulty(mode);
    setFlippedIds([]);
    setMoves(0);
    setSeconds(0);
    setIsWon(false);
    setIsChatVJMatched(false);

    if (timerRef.current) clearInterval(timerRef.current);

    // Deck definition with special ChatVJ cards!
    const chatvjCard = { type: CHATVJ_CARD_TYPE, label: '✨ ChatVJ', isChatVJ: true };
    const rocketCard = { type: 'rocket', label: '🚀', isChatVJ: false };
    const brainCard = { type: 'brain', label: '🧠', isChatVJ: false };
    const sparkCard = { type: 'spark', label: '⚡', isChatVJ: false };
    const gemCard = { type: 'gem', label: '💎', isChatVJ: false };
    const lightCard = { type: 'light', label: '💡', isChatVJ: false };
    const targetCard = { type: 'target', label: '🎯', isChatVJ: false };
    const starCard = { type: 'star', label: '🌟', isChatVJ: false };

    let selectedPairs: typeof chatvjCard[] = [];
    if (mode === 'quick') {
      // 4 cards: 2 pairs (1 ChatVJ pair + 1 Rocket pair)
      selectedPairs = [chatvjCard, rocketCard];
    } else if (mode === 'medium') {
      // 8 cards: 4 pairs
      selectedPairs = [chatvjCard, rocketCard, brainCard, sparkCard];
    } else {
      // 16 cards: 8 pairs
      selectedPairs = [chatvjCard, rocketCard, brainCard, sparkCard, gemCard, lightCard, targetCard, starCard];
    }

    const deck: CardItem[] = [...selectedPairs, ...selectedPairs]
      .sort(() => Math.random() - 0.5)
      .map((item, idx) => ({
        id: idx,
        type: item.type,
        label: item.label,
        isChatVJ: item.isChatVJ,
        flipped: false,
        matched: false
      }));

    setCards(deck);

    // Start timer
    timerRef.current = setInterval(() => {
      setSeconds(s => s + 1);
    }, 1000);
  };

  useEffect(() => {
    initGame('quick');
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleCardClick = (id: number) => {
    if (flippedIds.length === 2 || cards[id].flipped || cards[id].matched) return;

    const newCards = [...cards];
    newCards[id].flipped = true;
    const newFlipped = [...flippedIds, id];
    setCards(newCards);
    setFlippedIds(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;

      if (newCards[first].type === newCards[second].type) {
        newCards[first].matched = true;
        newCards[second].matched = true;
        setCards(newCards);
        setFlippedIds([]);

        if (newCards[first].isChatVJ) {
          setIsChatVJMatched(true);
        }

        // Check if all matched
        if (newCards.every(c => c.matched)) {
          if (timerRef.current) clearInterval(timerRef.current);
          setIsWon(true);
          const baseScore = difficulty === 'quick' ? 100 : difficulty === 'medium' ? 150 : 250;
          const finalScore = Math.max(50, baseScore - moves * 5);
          onWin(finalScore);
        }
      } else {
        setTimeout(() => {
          newCards[first].flipped = false;
          newCards[second].flipped = false;
          setCards(newCards);
          setFlippedIds([]);
        }, 700);
      }
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      {/* Top Difficulty & Status Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1.5rem',
          paddingBottom: '1rem',
          borderBottom: '1px solid var(--border-light)'
        }}
      >
        {/* Difficulty Mode Selector */}
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          {[
            { key: 'quick', label: '⚡ 4 Cards (Quick Blitz)' },
            { key: 'medium', label: '🎯 8 Cards (Standard)' },
            { key: 'full', label: '🧠 16 Cards (Master)' }
          ].map(m => (
            <button
              key={m.key}
              onClick={() => initGame(m.key as any)}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: '0.65rem',
                fontSize: '0.775rem',
                fontWeight: 700,
                border: '1px solid var(--border-light)',
                backgroundColor: difficulty === m.key ? 'var(--primary)' : 'var(--bg-subtle)',
                color: difficulty === m.key ? 'white' : 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Moves & Timer Counters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            <Timer size={16} color="var(--primary)" />
            <span>{seconds}s</span>
          </div>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            Moves: <strong style={{ color: 'var(--text-main)' }}>{moves}</strong>
          </div>
          <button
            onClick={() => initGame(difficulty)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: 'none',
              border: 'none',
              color: 'var(--primary)',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '0.85rem'
            }}
          >
            <RotateCcw size={15} /> Restart
          </button>
        </div>
      </div>

      {/* Memory Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            difficulty === 'quick'
              ? 'repeat(2, 1fr)'
              : difficulty === 'medium'
              ? 'repeat(4, 1fr)'
              : 'repeat(4, 1fr)',
          gap: '1rem',
          maxWidth: difficulty === 'quick' ? '320px' : '480px',
          margin: '0 auto 1.5rem',
          minHeight: '260px',
          alignItems: 'center'
        }}
      >
        {cards.map(c => {
          const isOpen = c.flipped || c.matched;
          return (
            <div
              key={c.id}
              onClick={() => handleCardClick(c.id)}
              style={{
                aspectRatio: '1',
                backgroundColor: isOpen
                  ? c.isChatVJ
                    ? 'rgba(99, 102, 241, 0.18)'
                    : 'var(--primary-light)'
                  : 'var(--bg-subtle)',
                border: `2px solid ${
                  c.matched
                    ? 'var(--success)'
                    : isOpen
                    ? c.isChatVJ
                      ? '#6366F1'
                      : 'var(--primary)'
                    : 'var(--border-light)'
                }`,
                borderRadius: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: difficulty === 'quick' ? '2.5rem' : '1.85rem',
                cursor: isOpen ? 'default' : 'pointer',
                boxShadow: isOpen
                  ? '0 8px 24px rgba(99, 102, 241, 0.25)'
                  : '0 4px 10px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: isOpen ? 'scale(1.03)' : 'scale(1)',
                userSelect: 'none',
                position: 'relative'
              }}
            >
              {isOpen ? (
                c.isChatVJ ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem' }}>
                    <img
                      src="/chatvj-avatar.png"
                      alt="ChatVJ"
                      style={{
                        width: difficulty === 'quick' ? '56px' : '40px',
                        height: difficulty === 'quick' ? '56px' : '40px',
                        borderRadius: '0.75rem',
                        boxShadow: '0 4px 12px rgba(6, 182, 212, 0.4)'
                      }}
                    />
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--primary)' }}>CHATVJ</span>
                  </div>
                ) : (
                  <span>{c.label}</span>
                )
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
                  <img
                    src="/chatvj-avatar.png"
                    alt="Card Back"
                    style={{
                      width: difficulty === 'quick' ? '38px' : '28px',
                      height: difficulty === 'quick' ? '38px' : '28px',
                      borderRadius: '50%',
                      opacity: 0.35,
                      filter: 'grayscale(100%)'
                    }}
                  />
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontWeight: 700 }}>?</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Instant ChatVJ Match Banner */}
      {isChatVJMatched && !isWon && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.4rem 1rem',
            backgroundColor: 'rgba(99, 102, 241, 0.15)',
            border: '1px solid var(--primary)',
            borderRadius: '2rem',
            fontSize: '0.825rem',
            fontWeight: 700,
            color: 'var(--primary)',
            animation: 'pulse 1.5s infinite'
          }}
        >
          <span>✨ ChatVJ Pair Matched! (+50 Bonus)</span>
        </div>
      )}

      {/* CONGRATULATIONS CELEBRATION MODAL */}
      {isWon && (
        <div
          style={{
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            border: '2px solid var(--success)',
            borderRadius: '1.25rem',
            padding: '1.5rem',
            marginTop: '1rem',
            animation: 'fadeIn 0.3s ease'
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '0.25rem' }}>🎉 🏆 ✨</div>
          <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--success)', margin: '0.25rem 0' }}>
            CONGRATULATIONS! CHATVJ MEMORY CHAMPION!
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0.2rem 0 1rem' }}>
            You solved the memory puzzle in <strong>{moves} moves</strong> ({seconds}s)! Cognitive focus restored.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => initGame(difficulty)}
              style={{
                padding: '0.65rem 1.5rem',
                backgroundColor: 'var(--success)',
                color: 'white',
                border: 'none',
                borderRadius: '0.75rem',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
              }}
            >
              <RotateCcw size={16} />
              <span>Play Again</span>
            </button>

            <button
              onClick={() => onSwitchGame('math')}
              style={{
                padding: '0.65rem 1.25rem',
                backgroundColor: 'var(--primary)',
                color: 'white',
                border: 'none',
                borderRadius: '0.75rem',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              <span>Try Math Blitz</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   2. UPGRADED MENTAL MATH BLITZ GAME
========================================================================= */

function MentalMathGame({ onWin }: { onWin: (score: number, streak: number) => void }) {
  const [problem, setProblem] = useState({ a: 12, b: 7, op: '+', ans: 19 });
  const [userAns, setUserAns] = useState('');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isGameOver, setIsGameOver] = useState(false);

  const generateProblem = () => {
    const ops = ['+', '-', '*'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a = Math.floor(Math.random() * 20) + 1;
    let b = Math.floor(Math.random() * 20) + 1;
    let ans = 0;
    if (op === '+') ans = a + b;
    if (op === '-') {
      if (b > a) [a, b] = [b, a];
      ans = a - b;
    }
    if (op === '*') {
      a = Math.floor(Math.random() * 12) + 1;
      b = Math.floor(Math.random() * 12) + 1;
      ans = a * b;
    }
    setProblem({ a, b, op, ans });
    setUserAns('');
  };

  useEffect(() => {
    generateProblem();
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timer);
          setIsGameOver(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(userAns.trim()) === problem.ans) {
      const newScore = score + 10 * (streak + 1);
      const newStreak = streak + 1;
      setScore(newScore);
      setStreak(newStreak);
      generateProblem();
      if (newStreak % 3 === 0) {
        onWin(newScore, newStreak);
      }
    } else {
      setStreak(0);
      generateProblem();
    }
  };

  const handleRestart = () => {
    setScore(0);
    setStreak(0);
    setTimeLeft(30);
    setIsGameOver(false);
    generateProblem();
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#06B6D4', fontWeight: 800, fontSize: '0.95rem' }}>
          <Timer size={18} /> {timeLeft}s remaining
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#F59E0B', fontWeight: 800, fontSize: '0.95rem' }}>
          <Flame size={18} /> Streak: {streak}x
        </div>
        <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-main)' }}>Score: {score}</div>
      </div>

      {!isGameOver ? (
        <form onSubmit={handleSubmit} style={{ maxWidth: '340px', margin: '0 auto' }}>
          <div
            style={{
              fontSize: '2.75rem',
              fontWeight: 900,
              margin: '1.5rem 0',
              color: 'var(--text-main)',
              letterSpacing: '0.05em'
            }}
          >
            {problem.a} {problem.op} {problem.b} = ?
          </div>

          <input
            type="number"
            autoFocus
            value={userAns}
            onChange={e => setUserAns(e.target.value)}
            placeholder="Type answer..."
            style={{
              width: '100%',
              padding: '0.85rem',
              fontSize: '1.3rem',
              textAlign: 'center',
              borderRadius: '0.85rem',
              border: '2px solid var(--primary)',
              outline: 'none',
              marginBottom: '1rem',
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-main)',
              boxSizing: 'border-box'
            }}
          />

          <button
            type="submit"
            style={{
              width: '100%',
              padding: '0.85rem',
              backgroundColor: '#06B6D4',
              color: 'white',
              border: 'none',
              borderRadius: '0.85rem',
              fontWeight: 800,
              fontSize: '1rem',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(6, 182, 212, 0.3)'
            }}
          >
            Submit Answer (Enter)
          </button>
        </form>
      ) : (
        <div style={{ padding: '1.5rem', backgroundColor: 'var(--bg-subtle)', borderRadius: '1.25rem' }}>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 900 }}>⚡ Time Up! Great Blitz!</h3>
          <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1.5rem' }}>
            Final Score: <strong style={{ color: 'var(--primary)', fontSize: '1.1rem' }}>{score} points</strong>
          </p>
          <button
            onClick={handleRestart}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: 'var(--primary)',
              color: 'white',
              border: 'none',
              borderRadius: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   3. UPGRADED WORD ANAGRAM GAME
========================================================================= */

const WORDS = [
  { word: 'ORCHESTRATOR', hint: 'Auto-routes user intents to specialized sub-agents' },
  { word: 'PRODUCTIVITY', hint: 'The state or measure of achieving maximum efficiency' },
  { word: 'SCHEDULER', hint: 'Manages meeting slots and checks calendar conflicts' },
  { word: 'RESEARCHER', hint: 'Deep dives and gathers verified authoritative citations' },
  { word: 'ALGORITHM', hint: 'Step-by-step procedural logic for solving problems' }
];

function WordAnagramGame({ onWin }: { onWin: (score: number) => void }) {
  const [index, setIndex] = useState(0);
  const [scrambled, setScrambled] = useState('');
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [isCorrect, setIsCorrect] = useState(false);

  const current = WORDS[index % WORDS.length];

  useEffect(() => {
    const chars = current.word.split('').sort(() => Math.random() - 0.5);
    setScrambled(chars.join(' '));
    setInput('');
    setIsCorrect(false);
  }, [index, current.word]);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim().toUpperCase() === current.word) {
      setIsCorrect(true);
      setScore(s => s + 50);
      onWin(50);
      setTimeout(() => {
        setIndex(i => i + 1);
      }, 1200);
    }
  };

  return (
    <div style={{ textAlign: 'center', maxWidth: '420px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <span style={{ fontWeight: 700, color: '#EC4899', fontSize: '0.85rem' }}>Challenge #{index + 1}</span>
        <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>Score: {score} pts</span>
      </div>

      <div
        style={{
          fontSize: '2.1rem',
          fontWeight: 900,
          letterSpacing: '0.15em',
          margin: '1.25rem 0',
          color: 'var(--text-main)',
          backgroundColor: 'var(--bg-subtle)',
          padding: '1rem',
          borderRadius: '1rem',
          border: '1px solid var(--border-light)'
        }}
      >
        {scrambled}
      </div>

      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
        💡 <em>Hint: {current.hint}</em>
      </p>

      {isCorrect ? (
        <div style={{ padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.15)', borderRadius: '0.75rem', color: 'var(--success)', fontWeight: 800, fontSize: '1.1rem' }}>
          ✓ Brilliant! Next Word Loading...
        </div>
      ) : (
        <form onSubmit={handleCheck}>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Unscramble the word..."
            autoFocus
            style={{
              width: '100%',
              padding: '0.85rem',
              textAlign: 'center',
              fontSize: '1.1rem',
              fontWeight: 700,
              borderRadius: '0.75rem',
              border: '2px solid #EC4899',
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-main)',
              marginBottom: '1rem',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          />
          <button
            type="submit"
            style={{
              width: '100%',
              padding: '0.85rem',
              backgroundColor: '#EC4899',
              color: 'white',
              border: 'none',
              borderRadius: '0.75rem',
              fontWeight: 800,
              fontSize: '0.95rem',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(236, 72, 153, 0.3)'
            }}
          >
            Verify Word
          </button>
        </form>
      )}
    </div>
  );
}

/* =========================================================================
   4. UPGRADED QUICK TRIVIA GAME
========================================================================= */

const TRIVIA = [
  {
    q: 'What fundamental quantum phenomenon allows qubits to exist in multiple state combinations simultaneously?',
    options: ['Superposition', 'Entanglement', 'Decoherence', 'Quantum Tunneling'],
    ans: 'Superposition',
    explanation: 'Superposition enables qubits to evaluate exponentially large linear combinations of states.'
  },
  {
    q: 'Which specialized agent in ChatVJ coordinates autonomous tool execution across the entire fleet?',
    options: ['AI Orchestrator', 'Smart Scheduler', 'Deep Researcher', 'Senior Developer'],
    ans: 'AI Orchestrator',
    explanation: 'The AI Orchestrator acts as the central router and fleet dispatcher.'
  },
  {
    q: 'What is the primary architectural advantage of Retrieval-Augmented Generation (RAG)?',
    options: ['Grounds LLM answers in external verified documents', 'Reduces GPU hardware requirements to zero', 'Replaces relational database schemas', 'Eliminates network latency completely'],
    ans: 'Grounds LLM answers in external verified documents',
    explanation: 'RAG retrieves relevant document chunks to reduce hallucinations and provide source citations.'
  }
];

function QuickTriviaGame({ onWin }: { onWin: (score: number) => void }) {
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const currentQ = TRIVIA[qIndex % TRIVIA.length];

  const handleSelect = (opt: string) => {
    setSelectedOpt(opt);
    if (opt === currentQ.ans) {
      setScore(s => s + 50);
      onWin(50);
    }
  };

  const handleNext = () => {
    setSelectedOpt(null);
    setQIndex(i => i + 1);
  };

  return (
    <div style={{ textAlign: 'center', maxWidth: '520px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <span style={{ fontWeight: 700, color: '#3B82F6', fontSize: '0.85rem' }}>
          Question {qIndex + 1} of {TRIVIA.length}
        </span>
        <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>Score: {score} pts</span>
      </div>

      <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '1rem 0 1.5rem', lineHeight: 1.4 }}>
        {currentQ.q}
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {currentQ.options.map(opt => {
          let bg = 'var(--bg-subtle)';
          let border = 'var(--border-light)';
          if (selectedOpt) {
            if (opt === currentQ.ans) {
              bg = 'rgba(16, 185, 129, 0.18)';
              border = 'var(--success)';
            } else if (opt === selectedOpt) {
              bg = 'rgba(239, 68, 68, 0.18)';
              border = 'var(--danger)';
            }
          }
          return (
            <button
              key={opt}
              onClick={() => !selectedOpt && handleSelect(opt)}
              style={{
                padding: '0.85rem 1.15rem',
                borderRadius: '0.85rem',
                border: `1px solid ${border}`,
                backgroundColor: bg,
                fontSize: '0.9rem',
                fontWeight: 600,
                color: 'var(--text-main)',
                cursor: selectedOpt ? 'default' : 'pointer',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'all 0.15s ease'
              }}
            >
              <span>{opt}</span>
              {selectedOpt && opt === currentQ.ans && <Check size={16} color="var(--success)" />}
            </button>
          );
        })}
      </div>

      {selectedOpt && (
        <div style={{ marginTop: '1.25rem', animation: 'fadeIn 0.2s ease' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            💡 <em>{currentQ.explanation}</em>
          </p>
          <button
            onClick={handleNext}
            style={{
              padding: '0.65rem 1.75rem',
              backgroundColor: 'var(--primary)',
              color: 'white',
              border: 'none',
              borderRadius: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Next Question &rarr;
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   5. UPGRADED REACTION REFLEX TESTER
========================================================================= */

function ReactionReflexGame({ onWin }: { onWin: (ms: number) => void }) {
  const [state, setState] = useState<'idle' | 'waiting' | 'ready' | 'result'>('idle');
  const [startTime, setStartTime] = useState(0);
  const [reactionTime, setReactionTime] = useState<number | null>(null);

  const startTest = () => {
    setState('waiting');
    const delay = Math.floor(Math.random() * 2500) + 1500;
    setTimeout(() => {
      setState('ready');
      setStartTime(Date.now());
    }, delay);
  };

  const handleClick = () => {
    if (state === 'waiting') {
      alert('Too early! Wait for the screen to turn GREEN.');
      setState('idle');
    } else if (state === 'ready') {
      const ms = Date.now() - startTime;
      setReactionTime(ms);
      setState('result');
      onWin(ms);
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div
        onClick={state === 'waiting' || state === 'ready' ? handleClick : undefined}
        style={{
          height: '260px',
          borderRadius: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: state === 'waiting' || state === 'ready' ? 'pointer' : 'default',
          backgroundColor:
            state === 'waiting'
              ? '#EF4444'
              : state === 'ready'
              ? '#10B981'
              : 'var(--bg-subtle)',
          color: state === 'waiting' || state === 'ready' ? 'white' : 'var(--text-main)',
          border: '1px solid var(--border-light)',
          transition: 'background 0.08s ease',
          userSelect: 'none'
        }}
      >
        {state === 'idle' && (
          <div style={{ padding: '1rem' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem'
              }}
            >
              <Zap size={28} color="#10B981" />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: '0 0 0.4rem' }}>
              Cognitive Reflex Speed Test
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', maxWidth: '340px', margin: '0 auto 1.25rem' }}>
              Click Start, wait for the red box to flash GREEN, then click instantly!
            </p>
            <button
              onClick={startTest}
              style={{
                padding: '0.75rem 2rem',
                backgroundColor: 'var(--primary)',
                color: 'white',
                border: 'none',
                borderRadius: '0.75rem',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: 'pointer',
                boxShadow: '0 4px 15px var(--primary-glow)'
              }}
            >
              Start Reflex Test
            </button>
          </div>
        )}

        {state === 'waiting' && (
          <div>
            <h3 style={{ fontSize: '1.75rem', fontWeight: 900, letterSpacing: '0.05em' }}>
              🔴 Hold On... Wait for Green
            </h3>
            <p style={{ fontSize: '0.9rem', opacity: 0.9 }}>Get your cursor ready!</p>
          </div>
        )}

        {state === 'ready' && (
          <div>
            <h3 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '0.05em' }}>
              🟢 CLICK NOW!
            </h3>
          </div>
        )}

        {state === 'result' && (
          <div style={{ padding: '1rem' }}>
            <h3 style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--primary)', margin: '0 0 0.25rem' }}>
              ⚡ {reactionTime} ms
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0 0 1.25rem' }}>
              {reactionTime! < 240
                ? '🏆 Lightning Fast! Top 5% Cognitive Speed.'
                : reactionTime! < 320
                ? '⚡ Sharp and focused!'
                : '👍 Solid reaction. Good mental reset.'}
            </p>
            <button
              onClick={startTest}
              style={{
                padding: '0.65rem 1.5rem',
                backgroundColor: 'var(--primary)',
                color: 'white',
                border: 'none',
                borderRadius: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
