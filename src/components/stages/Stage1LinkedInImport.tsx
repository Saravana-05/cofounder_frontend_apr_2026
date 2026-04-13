import React, { useState } from 'react';
import {
  Box, Typography, TextField, Button, Divider,
  CircularProgress, Chip, Alert, Stepper, Step, StepLabel,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PersonIcon from '@mui/icons-material/Person';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import WorkIcon from '@mui/icons-material/Work';
import SchoolIcon from '@mui/icons-material/School';
import EditNoteIcon from '@mui/icons-material/EditNote';
import { profileService } from '../../services/api';
import type { Profile } from '../../types';

// ─── Constants ───────────────────────────────────────────────────────────────

const DOMAINS: string[] = [
  'AI / SaaS', 'Fintech', 'HealthTech', 'EdTech',
  'D2C / Consumer', 'DeepTech', 'Climate Tech', 'B2B Enterprise',
];

const EMPTY_FORM: Profile = {
  full_name: '',
  city: '',
  current_role: '',
  primary_domain: '',
  years_of_experience: 0,
  education: '',
};

// ─── Client-side LinkedIn URL pre-check ──────────────────────────────────────

function validateLinkedInUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return 'Please enter your LinkedIn profile URL.';
  const pattern = /^https?:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9\-_%]+\/?$/;
  if (!pattern.test(trimmed)) {
    return 'Use the format: https://linkedin.com/in/your-username';
  }
  return null;
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  onComplete: () => void;
  setProfile: (p: Profile | null) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Stage1LinkedInImport({ onComplete, setProfile }: Props): React.ReactElement {
  // Step 0 = URL entry, Step 1 = manual form
  const [step, setStep] = useState<0 | 1>(0);
  const [url, setUrl] = useState('');
  const [cleanUrl, setCleanUrl] = useState('');
  const [urlError, setUrlError] = useState('');
  const [validating, setValidating] = useState(false);
  const [form, setForm] = useState<Profile>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  // ── Step 0: validate URL ──
  const handleValidate = async (): Promise<void> => {
    const clientError = validateLinkedInUrl(url);
    if (clientError) { setUrlError(clientError); return; }

    setUrlError('');
    setValidating(true);
    try {
      const res = await profileService.validateLinkedIn(url.trim());
      setCleanUrl(res.data.linkedin_url as string);
      setStep(1);
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setUrlError(detail ?? 'Could not validate URL. Please check and try again.');
    } finally {
      setValidating(false);
    }
  };

  // ── Step 1: field changes ──
  const handleChange = (field: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement>): void => {
    setForm(f => ({ ...f, [field]: field === 'years_of_experience' ? Number(e.target.value) : e.target.value }));
  };

  // ── Step 1: save & continue ──
  const handleContinue = async (): Promise<void> => {
  setSaving(true);
  setSaveError('');
  try {
    await profileService.create({ ...form, linkedin_url: cleanUrl });
  } catch {
    // profile saved locally even if API fails — proceed regardless
  } finally {
    setProfile(form);
    setSaving(false);
    onComplete();
  }
};
  const canContinue = form.full_name.trim() && form.primary_domain;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.4 }}
    >
      <Box>

        {/* ── Header ── */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
          <Box sx={{
            width: 40, height: 40, borderRadius: '10px',
            background: 'rgba(21,101,192,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <LinkedInIcon sx={{ color: '#4A90D9', fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 700, color: 'text.primary', fontSize: '1.3rem' }}>
              {step === 0 ? 'Link Your LinkedIn Profile' : 'Fill In Your Details'}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem' }}>
              {step === 0
                ? 'Enter your LinkedIn URL — we\'ll verify it, then you fill in your info'
                : `Linked to ${cleanUrl.replace('https://www.', '')}`}
            </Typography>
          </Box>
        </Box>

        {/* ── Mini stepper ── */}
        <Stepper activeStep={step} sx={{ mb: 3 }}>
          <Step completed={step > 0}>
            <StepLabel
              StepIconProps={{ sx: { color: step > 0 ? '#22C55E !important' : undefined } }}
              sx={{ '& .MuiStepLabel-label': { fontSize: '0.78rem', color: 'text.secondary' } }}
            >
              Verify URL
            </StepLabel>
          </Step>
          <Step>
            <StepLabel sx={{ '& .MuiStepLabel-label': { fontSize: '0.78rem', color: 'text.secondary' } }}>
              Enter Details
            </StepLabel>
          </Step>
        </Stepper>

        {/* ══════════════════════════════════════════
            STEP 0 — LinkedIn URL entry & validation
        ══════════════════════════════════════════ */}
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <Box sx={{ display: 'flex', gap: 1.5, mb: 1.5 }}>
                <TextField
                  fullWidth
                  placeholder="https://linkedin.com/in/your-username"
                  value={url}
                  onChange={e => { setUrl(e.target.value); if (urlError) setUrlError(''); }}
                  onKeyDown={e => e.key === 'Enter' && !validating && void handleValidate()}
                  error={!!urlError}
                  InputProps={{
                    startAdornment: <LinkedInIcon sx={{ color: urlError ? 'error.main' : '#4A90D9', mr: 1, fontSize: 20 }} />,
                  }}
                />
                <Button
                  variant="contained"
                  onClick={() => void handleValidate()}
                  disabled={validating || !url.trim()}
                  sx={{ minWidth: 110, whiteSpace: 'nowrap' }}
                >
                  {validating
                    ? <CircularProgress size={18} sx={{ color: '#07111D' }} />
                    : 'Verify →'}
                </Button>
              </Box>

              <AnimatePresence>
                {urlError && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <Alert severity="error" sx={{ mb: 2, borderRadius: '10px', fontSize: '0.82rem' }}>
                      {urlError}
                    </Alert>
                  </motion.div>
                )}
              </AnimatePresence>

              <Box
                sx={{
                  p: 2, borderRadius: '10px',
                  background: 'rgba(74,144,217,0.06)',
                  border: '1px solid rgba(74,144,217,0.15)',
                }}
              >
                <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                  <EditNoteIcon sx={{ fontSize: 16, mt: '1px', color: '#4A90D9', flexShrink: 0 }} />
                  After verifying your URL, you'll manually enter your profile details — no automatic scraping, just you filling in your real info.
                </Typography>
              </Box>
            </motion.div>
          )}

          {/* ══════════════════════════════════════════
              STEP 1 — Manual profile form
          ══════════════════════════════════════════ */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {/* URL confirmed banner */}
              <Box sx={{
                display: 'flex', alignItems: 'center', gap: 1, mb: 2.5, p: 1.5,
                borderRadius: '10px',
                background: 'rgba(34,197,94,0.08)',
                border: '1px solid rgba(34,197,94,0.2)',
              }}>
                <CheckCircleIcon sx={{ color: '#22C55E', fontSize: 18 }} />
                <Typography sx={{ color: '#22C55E', fontSize: '0.8rem', fontWeight: 600 }}>
                  LinkedIn URL verified — now fill in your details below
                </Typography>
                <Button
                  size="small"
                  onClick={() => setStep(0)}
                  sx={{ ml: 'auto', fontSize: '0.72rem', color: 'text.secondary', minWidth: 0, p: '2px 8px' }}
                >
                  Change
                </Button>
              </Box>

              {/* Fields */}
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
                <TextField
                  label="Full Name *"
                  value={form.full_name}
                  onChange={handleChange('full_name')}
                  InputProps={{ startAdornment: <PersonIcon sx={{ color: 'text.secondary', mr: 1, fontSize: 18 }} /> }}
                />
                <TextField
                  label="City"
                  value={form.city}
                  onChange={handleChange('city')}
                  InputProps={{ startAdornment: <LocationOnIcon sx={{ color: 'text.secondary', mr: 1, fontSize: 18 }} /> }}
                />
                <TextField
                  label="Current Role"
                  value={form.current_role}
                  onChange={handleChange('current_role')}
                  InputProps={{ startAdornment: <WorkIcon sx={{ color: 'text.secondary', mr: 1, fontSize: 18 }} /> }}
                />
                <TextField
                  label="Years of Experience"
                  type="number"
                  value={form.years_of_experience}
                  onChange={handleChange('years_of_experience')}
                  inputProps={{ min: 0, max: 50 }}
                />
                <TextField
                  label="Education"
                  value={form.education}
                  onChange={handleChange('education')}
                  sx={{ gridColumn: '1 / -1' }}
                  placeholder="e.g. IIT Delhi · B.Tech Computer Science"
                  InputProps={{ startAdornment: <SchoolIcon sx={{ color: 'text.secondary', mr: 1, fontSize: 18 }} /> }}
                />
              </Box>

              {/* Domain */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', mb: 1, display: 'block', fontSize: '0.78rem' }}>
                  Primary Domain <span style={{ color: '#F5A623' }}>*</span>
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {DOMAINS.map(d => (
                    <Chip
                      key={d}
                      label={d}
                      clickable
                      onClick={() => setForm(f => ({ ...f, primary_domain: d }))}
                      sx={{
                        fontSize: '0.75rem',
                        background: form.primary_domain === d ? 'rgba(245,166,35,0.15)' : 'rgba(255,255,255,0.05)',
                        color: form.primary_domain === d ? '#F5A623' : 'text.secondary',
                        border: `1px solid ${form.primary_domain === d ? 'rgba(245,166,35,0.4)' : 'rgba(255,255,255,0.08)'}`,
                        '&:hover': { background: 'rgba(245,166,35,0.1)' },
                      }}
                    />
                  ))}
                </Box>
              </Box>

              {saveError && (
                <Alert severity="error" sx={{ mb: 2, borderRadius: '10px' }}>{saveError}</Alert>
              )}

              <Divider sx={{ borderColor: 'rgba(245,166,35,0.1)', mb: 3 }} />

              <Button
                variant="contained"
                fullWidth
                size="large"
                onClick={() => void handleContinue()}
                disabled={saving || !canContinue}
                sx={{ py: 1.5, fontSize: '1rem' }}
              >
                {saving
                  ? <CircularProgress size={22} sx={{ color: '#07111D' }} />
                  : 'Continue to Goals & Preferences →'}
              </Button>

              {!canContinue && (
                <Typography sx={{ textAlign: 'center', color: 'text.secondary', fontSize: '0.75rem', mt: 1 }}>
                  {!form.full_name.trim() ? 'Full name is required' : 'Please select a primary domain'}
                </Typography>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </Box>
    </motion.div>
  );
}