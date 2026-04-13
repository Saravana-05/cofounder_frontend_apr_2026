import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, CircularProgress } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import PsychologyIcon from '@mui/icons-material/Psychology';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { SYNAPSE_QUESTIONS } from '../../data/mockData';
import { synapseService } from '../../services/api';
import type { SynapseAnswers } from '../../types';

// ─── Score calculation ────────────────────────────────────────────────────────

function calculateSynapseScore(answers: SynapseAnswers): number {
  const vals = Object.values(answers).map(v => (v - 1) / 6);
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  return Math.round(avg * 100 * 10) / 10;
}

// ─── Label for each scale value ───────────────────────────────────────────────

const LABELS: Record<number, string> = {
  1: 'Strongly\nDisagree',
  2: 'Disagree',
  3: 'Slightly\nDisagree',
  4: 'Neutral',
  5: 'Slightly\nAgree',
  6: 'Agree',
  7: 'Strongly\nAgree',
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  onComplete: (score: number) => void;
  setSynapseScore: (score: number) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Stage3Synapse({ onComplete, setSynapseScore }: Props): React.ReactElement {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<SynapseAnswers>({});
  const [submitting, setSubmitting] = useState(false);
  const [direction, setDirection] = useState(1);
  const [justAnswered, setJustAnswered] = useState(false);

  const total = SYNAPSE_QUESTIONS.length;
  const question = SYNAPSE_QUESTIONS[current];
  const answered = Object.keys(answers).length;
  const currentAnswer = answers[question.id];
  const isLast = current === total - 1;
  const canSubmit = answered === total;

  // Auto-advance after selection with a short delay
  const selectAnswer = (val: number): void => {
    setAnswers(a => ({ ...a, [question.id]: val }));
    if (!isLast) {
      setJustAnswered(true);
      setTimeout(() => {
        setJustAnswered(false);
        setDirection(1);
        setCurrent(c => c + 1);
      }, 420);
    }
  };

  const goTo = (index: number): void => {
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
  };

  const handleSubmit = async (): Promise<void> => {
    setSubmitting(true);
    const score = calculateSynapseScore(answers);
    try {
      await synapseService.submit(answers);
    } catch { /* fall back silently */ }
    setSynapseScore(score);
    setSubmitting(false);
    onComplete(score);
  };

  // Keyboard support
  useEffect(() => {
    const handler = (e: KeyboardEvent): void => {
      const num = parseInt(e.key);
      if (num >= 1 && num <= 7) selectAnswer(num);
      if (e.key === 'ArrowRight' && currentAnswer && !isLast) goTo(current + 1);
      if (e.key === 'ArrowLeft' && current > 0) goTo(current - 1);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [current, currentAnswer, isLast]);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.4 }}
    >
      <Box>

        {/* ── Header ── */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{
              width: 40, height: 40, borderRadius: '10px',
              background: 'linear-gradient(135deg,rgba(245,166,35,0.15),rgba(21,101,192,0.15))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <PsychologyIcon sx={{ color: '#F5A623', fontSize: 22 }} />
            </Box>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Typography sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 700, fontSize: '1.2rem' }}>
                  SYNAPSE
                </Typography>
                <ElectricBoltIcon sx={{ color: '#F5A623', fontSize: 16 }} />
              </Box>
              <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                Tap a number — moves automatically
              </Typography>
            </Box>
          </Box>

          {/* Compact counter */}
          <Box sx={{
            px: 2, py: 0.75, borderRadius: '20px',
            background: 'rgba(245,166,35,0.08)',
            border: '1px solid rgba(245,166,35,0.2)',
            textAlign: 'center',
          }}>
            <Typography sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 700, fontSize: '1.1rem', color: '#F5A623', lineHeight: 1 }}>
              {current + 1}<span style={{ fontSize: '0.7rem', color: 'rgba(245,166,35,0.6)', fontWeight: 400 }}>/{total}</span>
            </Typography>
            <Typography sx={{ fontSize: '0.62rem', color: 'text.secondary' }}>
              {answered} done
            </Typography>
          </Box>
        </Box>

        {/* ── Thin progress track ── */}
        <Box sx={{ display: 'flex', gap: '3px', mb: 3 }}>
          {SYNAPSE_QUESTIONS.map((q, i) => (
            <Box
              key={i}
              onClick={() => goTo(i)}
              sx={{
                flex: 1, height: 4, borderRadius: '2px', cursor: 'pointer',
                background: i === current
                  ? '#F5A623'
                  : answers[q.id] !== undefined
                  ? 'rgba(245,166,35,0.45)'
                  : 'rgba(255,255,255,0.08)',
                transition: 'background 0.2s ease',
                '&:hover': { background: i !== current ? 'rgba(245,166,35,0.3)' : '#F5A623' },
              }}
            />
          ))}
        </Box>

        {/* ── Question card ── */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current}
            custom={direction}
            initial={{ opacity: 0, x: direction * 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -50 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            <Box sx={{
              p: { xs: 2.5, md: 3.5 },
              borderRadius: '18px',
              border: `1px solid ${justAnswered ? 'rgba(34,197,94,0.35)' : 'rgba(245,166,35,0.15)'}`,
              background: justAnswered ? 'rgba(34,197,94,0.05)' : 'rgba(13,27,42,0.9)',
              mb: 3,
              transition: 'all 0.3s ease',
              position: 'relative',
              overflow: 'hidden',
            }}>

              {/* Category badge */}
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
                <Box sx={{ width: 5, height: 5, borderRadius: '50%', background: '#F5A623' }} />
                <Typography sx={{ fontSize: '0.65rem', color: '#F5A623', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  {question.category}
                </Typography>
              </Box>

              {/* Question text */}
              <Typography sx={{
                fontFamily: '"Sora",sans-serif', fontWeight: 500,
                fontSize: { xs: '1rem', md: '1.1rem' },
                color: 'text.primary', lineHeight: 1.65, mb: 3.5,
              }}>
                {question.text}
              </Typography>

              {/* ── 7-point scale as large labeled buttons ── */}
              <Box sx={{ display: 'flex', gap: { xs: '6px', md: '8px' } }}>
                {[1, 2, 3, 4, 5, 6, 7].map(v => {
                  const isSelected = currentAnswer === v;
                  const isDisagree = v <= 2;
                  const isAgree = v >= 6;
                  return (
                    <motion.div
                      key={v}
                      whileHover={{ scale: 1.06, y: -2 }}
                      whileTap={{ scale: 0.94 }}
                      style={{ flex: 1 }}
                    >
                      <Box
                        onClick={() => selectAnswer(v)}
                        sx={{
                          width: '100%',
                          paddingTop: { xs: '100%', md: '80%' },
                          position: 'relative',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          background: isSelected
                            ? isDisagree ? 'rgba(239,68,68,0.2)' : isAgree ? 'rgba(34,197,94,0.2)' : 'rgba(245,166,35,0.2)'
                            : 'rgba(255,255,255,0.04)',
                          border: `2px solid ${isSelected
                            ? isDisagree ? 'rgba(239,68,68,0.7)' : isAgree ? 'rgba(34,197,94,0.7)' : 'rgba(245,166,35,0.7)'
                            : 'rgba(255,255,255,0.08)'}`,
                          boxShadow: isSelected
                            ? isDisagree ? '0 0 14px rgba(239,68,68,0.25)' : isAgree ? '0 0 14px rgba(34,197,94,0.25)' : '0 0 14px rgba(245,166,35,0.25)'
                            : 'none',
                          transition: 'all 0.18s ease',
                        }}
                      >
                        <Box sx={{
                          position: 'absolute', inset: 0,
                          display: 'flex', flexDirection: 'column',
                          alignItems: 'center', justifyContent: 'center', gap: 0.3,
                        }}>
                          <Typography sx={{
                            fontFamily: '"Sora",sans-serif',
                            fontWeight: isSelected ? 700 : 500,
                            fontSize: { xs: '1rem', md: '1.15rem' },
                            color: isSelected
                              ? isDisagree ? '#EF4444' : isAgree ? '#22C55E' : '#F5A623'
                              : 'rgba(255,255,255,0.5)',
                            lineHeight: 1,
                          }}>
                            {v}
                          </Typography>
                        </Box>
                      </Box>
                      {/* Label below — only show at extremes and middle */}
                      <Typography sx={{
                        fontSize: '0.52rem', color: isSelected ? 'text.primary' : 'text.secondary',
                        textAlign: 'center', mt: 0.5, lineHeight: 1.3,
                        whiteSpace: 'pre-line',
                        opacity: (v === 1 || v === 4 || v === 7) ? 1 : 0,
                        fontWeight: isSelected ? 600 : 400,
                        transition: 'all 0.2s ease',
                      }}>
                        {LABELS[v]}
                      </Typography>
                    </motion.div>
                  );
                })}
              </Box>

              {/* Answered checkmark overlay */}
              <AnimatePresence>
                {justAnswered && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    style={{
                      position: 'absolute', top: 16, right: 16,
                      display: 'flex', alignItems: 'center', gap: 4,
                    }}
                  >
                    <CheckCircleIcon sx={{ color: '#22C55E', fontSize: 20 }} />
                    <Typography sx={{ fontSize: '0.72rem', color: '#22C55E', fontWeight: 600 }}>
                      Next →
                    </Typography>
                  </motion.div>
                )}
              </AnimatePresence>
            </Box>
          </motion.div>
        </AnimatePresence>

        {/* ── Navigation row ── */}
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <Button
            variant="outlined"
            onClick={() => goTo(current - 1)}
            disabled={current === 0}
            sx={{ minWidth: 0, px: 2, py: 1.2, fontSize: '0.85rem' }}
          >
            ←
          </Button>

          {/* Unanswered jump shortcuts — show next 3 unanswered */}
          <Box sx={{ flex: 1, display: 'flex', gap: 1, overflow: 'hidden' }}>
            {SYNAPSE_QUESTIONS
              .map((q, i) => ({ q, i }))
              .filter(({ q, i }) => answers[q.id] === undefined && i !== current)
              .slice(0, 3)
              .map(({ q, i }) => (
                <Button
                  key={i}
                  size="small"
                  onClick={() => goTo(i)}
                  sx={{
                    minWidth: 0, px: 1.5, py: 0.6,
                    fontSize: '0.72rem', color: 'text.secondary',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    '&:hover': { borderColor: 'rgba(245,166,35,0.4)', color: '#F5A623' },
                  }}
                >
                  Q{i + 1}
                </Button>
              ))}
            {answered === total && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <CheckCircleIcon sx={{ color: '#22C55E', fontSize: 16 }} />
                <Typography sx={{ fontSize: '0.75rem', color: '#22C55E', fontWeight: 600 }}>
                  All answered!
                </Typography>
              </Box>
            )}
          </Box>

          {isLast ? (
            <Button
              variant="contained"
              onClick={() => void handleSubmit()}
              disabled={!canSubmit || submitting}
              startIcon={submitting ? undefined : <ElectricBoltIcon />}
              sx={{
                px: 3, py: 1.2,
                background: canSubmit ? 'linear-gradient(135deg,#F5A623,#FFD166)' : undefined,
                color: canSubmit ? '#07111D' : undefined,
                fontWeight: 700,
                fontSize: '0.85rem',
              }}
            >
              {submitting
                ? <CircularProgress size={20} sx={{ color: '#07111D' }} />
                : canSubmit ? 'Submit' : `${total - answered} left`}
            </Button>
          ) : (
            <Button
              variant="outlined"
              onClick={() => goTo(current + 1)}
              disabled={!currentAnswer}
              sx={{ minWidth: 0, px: 2, py: 1.2, fontSize: '0.85rem' }}
            >
              →
            </Button>
          )}
        </Box>

        {/* ── Keyboard hint ── */}
        <Typography sx={{ textAlign: 'center', fontSize: '0.65rem', color: 'rgba(255,255,255,0.2)', mt: 2 }}>
          Tip: press 1–7 on keyboard to answer · ← → to navigate
        </Typography>

      </Box>
    </motion.div>
  );
}