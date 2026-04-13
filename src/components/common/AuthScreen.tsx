import React, { useState } from 'react';
import {
  Box, Typography, TextField, Button, CircularProgress, Alert, Tabs, Tab,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { authService, profileService, preferenceService, synapseService } from '../../services/api';

interface Props {
  onAuth: () => void;
}

export default function AuthScreen({ onAuth }: Props): React.ReactElement {
  const [tab, setTab] = useState<0 | 1>(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const restoreUserState = async (): Promise<void> => {
    // Always wipe stale local state first
    ['cm_profile', 'cm_preferences', 'cm_stage', 'cm_synapse_score'].forEach(k =>
      localStorage.removeItem(k)
    );

    let hasProfile = false;
    let hasPreferences = false;
    let hasSynapse = false;

    // ── 1. Profile ──────────────────────────────────────────────────────────
    try {
      const res = await profileService.getMe();
      const p = res.data;
      localStorage.setItem('cm_profile', JSON.stringify({
        full_name: p.full_name ?? '',
        city: p.city ?? '',
        current_role: p.current_role ?? '',
        primary_domain: p.primary_domain ?? '',
        years_of_experience: p.years_of_experience ?? 0,
        education: p.education ?? '',
        linkedin_url: p.linkedin_url ?? '',
      }));
      hasProfile = true;
    } catch { /* 404 = fresh user */ }

    // ── 2. Preferences ──────────────────────────────────────────────────────
    if (hasProfile) {
      try {
        const res = await preferenceService.getMe();
        const pref = res.data;
        localStorage.setItem('cm_preferences', JSON.stringify({
          what_building: pref.what_building ?? '',
          startup_stage: pref.startup_stage ?? '',
          time_commitment: pref.time_commitment ?? '',
          skills_seeking: pref.skills_seeking ?? [],
          cofounder_personality: pref.cofounder_personality ?? [],
          must_have_filters: pref.must_have_filters ?? [],
        }));
        hasPreferences = true;
      } catch { /* 404 = no preferences yet */ }
    }

    // ── 3. Synapse ───────────────────────────────────────────────────────────
    if (hasPreferences) {
      try {
        const res = await synapseService.getMe();
        const score: number = res.data.synapse_score ?? 0;
        localStorage.setItem('cm_synapse_score', JSON.stringify(score));
        hasSynapse = true;
      } catch { /* 404 = not taken yet */ }
    }

    // ── Derive stage from what actually exists in backend ────────────────────
    const stage = !hasProfile ? 1
      : !hasPreferences ? 2
      : !hasSynapse ? 3
      : 4;

    localStorage.setItem('cm_stage', JSON.stringify(stage));
  };

  const handleSubmit = async (): Promise<void> => {
    if (!email.trim() || !password.trim()) {
      setError('Please enter email and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = tab === 1
        ? await authService.register({ email, password })
        : await authService.login({ email, password });

      const token: string = res.data.access_token;
      if (!token) throw new Error('No token returned');
      localStorage.setItem('token', token);

      await restoreUserState();
      onAuth();
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail;
      setError(detail ?? 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      background:
        'radial-gradient(ellipse at 10% 0%, rgba(21,101,192,0.12) 0%, transparent 55%), radial-gradient(ellipse at 90% 100%, rgba(245,166,35,0.08) 0%, transparent 55%), #07111D',
      display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2,
    }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ width: '100%', maxWidth: 420 }}
      >
        <Box sx={{
          borderRadius: '20px',
          border: '1px solid rgba(245,166,35,0.15)',
          background: 'rgba(13,27,42,0.85)',
          backdropFilter: 'blur(16px)',
          p: { xs: 3, md: 4.5 },
        }}>
          {/* Logo */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
            <Box sx={{
              width: 40, height: 40, borderRadius: '10px',
              background: 'linear-gradient(135deg, #1565C0, #4A90D9)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.2rem', boxShadow: '0 2px 12px rgba(21,101,192,0.4)',
            }}>∞</Box>
            <Box>
              <Typography sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 700, fontSize: '1rem', color: 'text.primary', lineHeight: 1.1 }}>
                Cofounders<span style={{ color: '#F5A623' }}> Matrimony</span>
              </Typography>
              <Typography sx={{ fontSize: '0.62rem', color: 'text.secondary', letterSpacing: '0.1em' }}>
                STARTUP MATCHMAKING
              </Typography>
            </Box>
          </Box>

          {/* Tabs */}
          <Tabs
            value={tab}
            onChange={(_, v) => { setTab(v); setError(''); }}
            sx={{
              mb: 3,
              '& .MuiTabs-indicator': { backgroundColor: '#F5A623' },
              '& .MuiTab-root': { color: 'text.secondary', fontSize: '0.85rem', fontFamily: '"Sora",sans-serif' },
              '& .Mui-selected': { color: '#F5A623 !important' },
            }}
          >
            <Tab label="Sign In" />
            <Tab label="Create Account" />
          </Tabs>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  fullWidth label="Email" type="email"
                  value={email} onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !loading && void handleSubmit()}
                  autoComplete="email"
                />
                <TextField
                  fullWidth label="Password" type="password"
                  value={password} onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !loading && void handleSubmit()}
                  autoComplete={tab === 1 ? 'new-password' : 'current-password'}
                />

                <AnimatePresence>
                  {error && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <Alert severity="error" sx={{ borderRadius: '10px', fontSize: '0.82rem' }}>{error}</Alert>
                    </motion.div>
                  )}
                </AnimatePresence>

                <Button
                  variant="contained" fullWidth size="large"
                  onClick={() => void handleSubmit()}
                  disabled={loading}
                  sx={{ py: 1.5, fontSize: '1rem', mt: 0.5 }}
                >
                  {loading
                    ? <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <CircularProgress size={18} sx={{ color: '#07111D' }} />
                        <Typography sx={{ fontSize: '0.85rem', color: '#07111D', fontWeight: 600 }}>
                          Restoring your progress…
                        </Typography>
                      </Box>
                    : tab === 0 ? 'Sign In →' : 'Create Account →'}
                </Button>
              </Box>
            </motion.div>
          </AnimatePresence>
        </Box>
      </motion.div>
    </Box>
  );
}