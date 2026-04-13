import React, { useState } from 'react';
import {
  Box, Typography, TextField, Button, Chip, Alert,
  FormControl, InputLabel, Select, MenuItem, CircularProgress,
} from '@mui/material';
import { motion } from 'framer-motion';
import TuneIcon from '@mui/icons-material/Tune';
import { preferenceService } from '../../services/api';
import {
  SKILLS_OPTIONS, PERSONALITY_OPTIONS, MUST_HAVE_OPTIONS,
  STARTUP_STAGES, TIME_COMMITMENTS,
} from '../../data/mockData';
import type { Preferences } from '../../types';

interface ChipGroupProps {
  options: string[];
  selected: string[];
  onToggle: (val: string) => void;
  max?: number | null;
  color?: 'primary' | 'gold';
}

function ChipGroup({ options, selected, onToggle, max = null, color = 'primary' }: ChipGroupProps): React.ReactElement {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
      {options.map(opt => {
        const isSelected = selected.includes(opt);
        const isDisabled = !isSelected && max !== null && selected.length >= max;
        return (
          <Chip
            key={opt}
            label={opt}
            clickable={!isDisabled}
            onClick={() => !isDisabled && onToggle(opt)}
            sx={{
              fontSize: '0.78rem',
              background: isSelected
                ? color === 'gold' ? 'rgba(245,166,35,0.18)' : 'rgba(21,101,192,0.2)'
                : 'rgba(255,255,255,0.04)',
              color: isSelected
                ? color === 'gold' ? '#F5A623' : '#4A90D9'
                : isDisabled ? 'rgba(255,255,255,0.2)' : 'text.secondary',
              border: `1px solid ${isSelected
                ? color === 'gold' ? 'rgba(245,166,35,0.4)' : 'rgba(21,101,192,0.35)'
                : 'rgba(255,255,255,0.08)'}`,
              transition: 'all 0.2s ease',
              opacity: isDisabled ? 0.4 : 1,
            }}
          />
        );
      })}
    </Box>
  );
}

function SectionLabel({ children, hint }: { children: React.ReactNode; hint?: string }): React.ReactElement {
  return (
    <Box sx={{ mb: 1.5 }}>
      <Typography sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 600, fontSize: '0.88rem', color: 'text.primary' }}>
        {children}
      </Typography>
      {hint && (
        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem' }}>
          {hint}
        </Typography>
      )}
    </Box>
  );
}

interface Props {
  onComplete: () => void;
  setPreferences: (p: Preferences | null) => void;
}

export default function Stage2Preferences({ onComplete, setPreferences }: Props): React.ReactElement {
  // Pre-fill from localStorage if returning user
  const [form, setForm] = useState<Preferences>(() => {
    try {
      const saved = localStorage.getItem('cm_preferences');
      return saved ? JSON.parse(saved) : {
        what_building: '',
        startup_stage: '',
        time_commitment: '',
        skills_seeking: [],
        cofounder_personality: [],
        must_have_filters: [],
      };
    } catch {
      return {
        what_building: '',
        startup_stage: '',
        time_commitment: '',
        skills_seeking: [],
        cofounder_personality: [],
        must_have_filters: [],
      };
    }
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const toggle = (field: keyof Pick<Preferences, 'skills_seeking' | 'cofounder_personality' | 'must_have_filters'>, max?: number) =>
    (val: string): void => {
      setForm(f => {
        const arr = f[field] as string[];
        if (arr.includes(val)) return { ...f, [field]: arr.filter(x => x !== val) };
        if (max !== undefined && arr.length >= max) return f;
        return { ...f, [field]: [...arr, val] };
      });
    };

  const handleSubmit = async (): Promise<void> => {
    setSaving(true);
    setError('');
    try {
      await preferenceService.save(form);
    } catch (err: unknown) {
      // Show error but still save locally and proceed
      const detail = (err as { response?: { data?: { detail?: string } } })
        ?.response?.data?.detail;
      setError(detail ?? 'Could not save to server, but your preferences are saved locally.');
    } finally {
      setPreferences(form);
      localStorage.setItem('cm_preferences', JSON.stringify(form));
      setSaving(false);
      onComplete();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.4 }}
    >
      <Box>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
          <Box sx={{
            width: 40, height: 40, borderRadius: '10px',
            background: 'rgba(245,166,35,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <TuneIcon sx={{ color: '#F5A623', fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 700, fontSize: '1.3rem' }}>
              Goals & Preferences
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem' }}>
              Help us understand what you're building and who you need
            </Typography>
          </Box>
        </Box>

        {error && (
          <Alert severity="warning" sx={{ mb: 2, borderRadius: '10px', fontSize: '0.82rem' }}>
            {error}
          </Alert>
        )}

        {/* What are you building */}
        <Box sx={{ mb: 3 }}>
          <SectionLabel>What are you building?</SectionLabel>
          <TextField
            fullWidth multiline rows={3}
            placeholder="Describe your startup idea, problem you're solving, and traction so far…"
            value={form.what_building}
            onChange={e => setForm(f => ({ ...f, what_building: e.target.value }))}
          />
        </Box>

        {/* Stage & Commitment */}
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
          <FormControl fullWidth>
            <InputLabel sx={{ color: 'text.secondary', '&.Mui-focused': { color: '#F5A623' } }}>
              Startup Stage
            </InputLabel>
            <Select
              value={form.startup_stage} label="Startup Stage"
              onChange={e => setForm(f => ({ ...f, startup_stage: e.target.value }))}
              MenuProps={{ PaperProps: { sx: { background: '#0D1B2A', border: '1px solid rgba(245,166,35,0.15)' } } }}
            >
              {STARTUP_STAGES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel sx={{ color: 'text.secondary', '&.Mui-focused': { color: '#F5A623' } }}>
              Time Commitment
            </InputLabel>
            <Select
              value={form.time_commitment} label="Time Commitment"
              onChange={e => setForm(f => ({ ...f, time_commitment: e.target.value }))}
              MenuProps={{ PaperProps: { sx: { background: '#0D1B2A', border: '1px solid rgba(245,166,35,0.15)' } } }}
            >
              {TIME_COMMITMENTS.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </Select>
          </FormControl>
        </Box>

        {/* Skills seeking */}
        <Box sx={{ mb: 3 }}>
          <SectionLabel hint="Select the skills you're looking for in a cofounder">
            Skills You're Seeking
          </SectionLabel>
          <ChipGroup options={SKILLS_OPTIONS} selected={form.skills_seeking} onToggle={toggle('skills_seeking')} color="primary" />
        </Box>

        {/* Personality */}
        <Box sx={{ mb: 3 }}>
          <SectionLabel hint="Pick up to 2 personality traits">
            Cofounder Personality Type
          </SectionLabel>
          <ChipGroup options={PERSONALITY_OPTIONS} selected={form.cofounder_personality} onToggle={toggle('cofounder_personality', 2)} max={2} color="gold" />
        </Box>

        {/* Must-haves */}
        <Box sx={{ mb: 3 }}>
          <SectionLabel hint="Non-negotiable requirements">
            Must-Have Filters
          </SectionLabel>
          <ChipGroup options={MUST_HAVE_OPTIONS} selected={form.must_have_filters} onToggle={toggle('must_have_filters')} color="primary" />
        </Box>

        <Button
          variant="contained" fullWidth size="large"
          onClick={() => void handleSubmit()}
          disabled={saving}
          sx={{ py: 1.5, fontSize: '1rem' }}
        >
          {saving
            ? <CircularProgress size={22} sx={{ color: '#07111D' }} />
            : 'Continue to SYNAPSE Test →'}
        </Button>
      </Box>
    </motion.div>
  );
}