import React from 'react';
import {
  Box, Typography, LinearProgress, Chip, Button, Skeleton,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import WorkIcon from '@mui/icons-material/Work';
import LockIcon from '@mui/icons-material/Lock';
import ConnectWithoutContactIcon from '@mui/icons-material/ConnectWithoutContact';
import type { Match, Stage } from '../../types';

interface ScoreBarProps {
  label: string;
  value: number;
  color: string;
}

function ScoreBar({ label, value, color }: ScoreBarProps): React.ReactElement {
  return (
    <Box sx={{ mb: 0.8 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
          {label}
        </Typography>
        <Typography variant="caption" sx={{ color, fontWeight: 600, fontSize: '0.7rem' }}>
          {value > 0 ? `${value.toFixed(0)}%` : '—'}
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={value}
        sx={{ height: 5, '& .MuiLinearProgress-bar': { background: color } }}
      />
    </Box>
  );
}

interface Props {
  match: Match;
  stage: Stage;
  index: number;
  onConnect?: (match: Match) => void;
}

export default function MatchCard({ match, stage, index, onConnect }: Props): React.ReactElement {
  const isBlurred = match.is_blurred;
  const isFinal = stage >= 4;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
    >
      <Box
        sx={{
          position: 'relative',
          borderRadius: '14px',
          border: '1px solid',
          borderColor: stage >= 3 ? 'rgba(245,166,35,0.25)' : 'rgba(255,255,255,0.07)',
          background: 'rgba(13,27,42,0.9)',
          backdropFilter: 'blur(10px)',
          p: 2,
          mb: 1.5,
          overflow: 'hidden',
          transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
          ...(!isBlurred && {
            '&:hover': {
              borderColor: 'rgba(245,166,35,0.4)',
              boxShadow: '0 4px 24px rgba(245,166,35,0.12)',
            },
          }),
        }}
      >
        {/* Gold rank badge for top match */}
        {index === 0 && stage >= 3 && (
          <Box
            sx={{
              position: 'absolute',
              top: 10,
              right: 10,
              background: 'linear-gradient(135deg,#F5A623,#FFD166)',
              color: '#07111D',
              borderRadius: '6px',
              px: 1,
              py: 0.25,
              fontSize: '0.62rem',
              fontWeight: 700,
              fontFamily: '"Sora",sans-serif',
              letterSpacing: '0.06em',
            }}
          >
            TOP MATCH
          </Box>
        )}

        {/* Header row */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
          {/* Avatar */}
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: isBlurred
                ? 'rgba(255,255,255,0.1)'
                : `linear-gradient(135deg, ${match.avatar_color || '#1565C0'}, ${match.avatar_color || '#1565C0'}88)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1rem',
              fontWeight: 700,
              color: '#fff',
              fontFamily: '"Sora",sans-serif',
              filter: isBlurred ? 'blur(6px)' : 'none',
              transition: 'filter 0.6s ease',
              flexShrink: 0,
            }}
          >
            {!isBlurred && match.avatar_initials}
          </Box>

          <Box sx={{ flex: 1, filter: isBlurred ? 'blur(5px)' : 'none', transition: 'filter 0.6s ease' }}>
            <Typography sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 600, fontSize: '0.875rem', color: 'text.primary', lineHeight: 1.3 }}>
              {isBlurred ? '██████ ████' : match.name}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.3 }}>
              <WorkIcon sx={{ fontSize: 11, color: 'text.secondary' }} />
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                {isBlurred ? '████████████' : match.role}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <LocationOnIcon sx={{ fontSize: 11, color: 'text.secondary' }} />
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                {isBlurred ? '████████' : match.location}
              </Typography>
            </Box>
          </Box>

          {/* Score circle */}
          <Box
            sx={{
              textAlign: 'center',
              background: 'rgba(245,166,35,0.08)',
              border: '1px solid rgba(245,166,35,0.2)',
              borderRadius: '10px',
              px: 1.25,
              py: 0.75,
              minWidth: 52,
            }}
          >
            <Typography
              sx={{
                fontFamily: '"Sora",sans-serif',
                fontWeight: 800,
                fontSize: '1.1rem',
                color: '#F5A623',
                lineHeight: 1,
                filter: isBlurred ? 'blur(4px)' : 'none',
                transition: 'filter 0.6s ease',
              }}
            >
              {match.final_score.toFixed(0)}
            </Typography>
            <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', fontWeight: 500 }}>
              MATCH
            </Typography>
          </Box>
        </Box>

        {/* Match tags */}
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1.5 }}>
          {([
            { label: 'Profile', active: stage >= 1, score: match.profile_score },
            { label: 'Skills', active: stage >= 1, score: match.skills_score },
            { label: 'Preferences', active: stage >= 2, score: match.preference_score },
            { label: '⚡ SYNAPSE', active: stage >= 3, score: match.synapse_score, special: true },
          ] as const).map(tag => (
            <Chip
              key={tag.label}
              label={
                tag.active && !isBlurred
                  ? `${tag.label} ${tag.score > 0 ? tag.score.toFixed(0) + '%' : ''}`
                  : tag.label
              }
              size="small"
              icon={!tag.active ? <LockIcon sx={{ fontSize: '10px !important' }} /> : undefined}
              sx={{
                fontSize: '0.65rem',
                height: 22,
                fontWeight: 600,
                background:
                  tag.active && !isBlurred
                    ? 'special' in tag && tag.special
                      ? 'linear-gradient(135deg,rgba(245,166,35,0.2),rgba(255,209,102,0.15))'
                      : 'rgba(21,101,192,0.2)'
                    : 'rgba(255,255,255,0.05)',
                color:
                  tag.active && !isBlurred
                    ? 'special' in tag && tag.special
                      ? '#F5A623'
                      : '#4A90D9'
                    : 'rgba(255,255,255,0.3)',
                border: `1px solid ${
                  tag.active && !isBlurred
                    ? 'special' in tag && tag.special
                      ? 'rgba(245,166,35,0.3)'
                      : 'rgba(21,101,192,0.3)'
                    : 'rgba(255,255,255,0.08)'
                }`,
                '& .MuiChip-icon': { color: 'rgba(255,255,255,0.3)' },
              }}
            />
          ))}
        </Box>

        {/* Score breakdown bars — visible in final stage */}
        <AnimatePresence>
          {isFinal && !isBlurred && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4 }}
            >
              <Box sx={{ mb: 1.5 }}>
                <ScoreBar label="Vision Alignment" value={match.vision_score} color="#F5A623" />
                <ScoreBar label="Skills Fit" value={match.skills_score} color="#4A90D9" />
                <ScoreBar label="Working Style" value={match.style_score} color="#22C55E" />
              </Box>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                size="small"
                startIcon={<ConnectWithoutContactIcon />}
                onClick={() => onConnect?.(match)}
                sx={{ fontSize: '0.8rem', py: 1 }}
              >
                Connect
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Blur overlay */}
        {isBlurred && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              borderRadius: '14px',
              background: 'linear-gradient(135deg, rgba(7,17,29,0.25), rgba(7,17,29,0.15))',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              pb: 1.5,
            }}
          >
            <Chip
              icon={<LockIcon sx={{ fontSize: '13px !important' }} />}
              label="Complete next step to reveal"
              size="small"
              sx={{
                fontSize: '0.65rem',
                background: 'rgba(7,17,29,0.85)',
                color: 'rgba(255,255,255,0.5)',
                border: '1px solid rgba(255,255,255,0.1)',
                backdropFilter: 'blur(4px)',
              }}
            />
          </Box>
        )}
      </Box>
    </motion.div>
  );
}
