import React from 'react';
import { Box, Typography, Skeleton, Divider } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import MatchCard from './MatchCard';
import type { Match, Stage } from '../../types';

function SkeletonCard(): React.ReactElement {
  return (
    <Box
      sx={{
        p: 2,
        mb: 1.5,
        borderRadius: '14px',
        border: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(13,27,42,0.9)',
      }}
    >
      <Box sx={{ display: 'flex', gap: 1.5, mb: 1.5 }}>
        <Skeleton variant="circular" width={44} height={44} sx={{ bgcolor: 'rgba(255,255,255,0.06)' }} />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="60%" sx={{ bgcolor: 'rgba(255,255,255,0.06)' }} />
          <Skeleton variant="text" width="80%" sx={{ bgcolor: 'rgba(255,255,255,0.06)' }} />
        </Box>
        <Skeleton
          variant="rounded"
          width={52}
          height={52}
          sx={{ bgcolor: 'rgba(255,255,255,0.06)', borderRadius: '10px' }}
        />
      </Box>
      <Box sx={{ display: 'flex', gap: 0.5, mb: 1 }}>
        {[70, 55, 65, 50].map((w, i) => (
          <Skeleton
            key={i}
            variant="rounded"
            width={w}
            height={22}
            sx={{ bgcolor: 'rgba(255,255,255,0.06)', borderRadius: '8px' }}
          />
        ))}
      </Box>
    </Box>
  );
}

const STAGE_MESSAGES: Record<Stage, { title: string; subtitle: string }> = {
  1: { title: 'Potential Matches', subtitle: 'Complete your profile to see full details' },
  2: { title: 'Matches Updating…', subtitle: 'Preferences refining your compatibility scores' },
  3: { title: 'SYNAPSE Unlocked', subtitle: 'Psychometric data sharpening your matches' },
  4: { title: 'Your Top Matches', subtitle: 'Ranked by full compatibility score' },
};

interface Props {
  matches: Match[];
  stage: Stage;
  loading: boolean;
  onConnect: (match: Match) => void;
}

export default function MatchesPanel({ matches, stage, loading, onConnect }: Props): React.ReactElement {
  const msg = STAGE_MESSAGES[stage] ?? STAGE_MESSAGES[1];

  return (
    <Box
      sx={{
        position: 'sticky',
        top: 24,
        height: 'calc(100vh - 160px)',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        '&::-webkit-scrollbar': { width: 4 },
        '&::-webkit-scrollbar-track': { background: 'transparent' },
        '&::-webkit-scrollbar-thumb': { background: 'rgba(245,166,35,0.2)', borderRadius: 4 },
      }}
    >
      {/* Panel header */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
          <PeopleAltIcon sx={{ color: '#F5A623', fontSize: 20 }} />
          <Typography
            sx={{
              fontFamily: '"Sora",sans-serif',
              fontWeight: 700,
              fontSize: '1rem',
              color: 'text.primary',
            }}
          >
            {msg.title}
          </Typography>
          {/* Live dot */}
          <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box
              component={motion.div}
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
              sx={{ width: 7, height: 7, borderRadius: '50%', background: '#22C55E' }}
            />
            <Typography sx={{ fontSize: '0.65rem', color: '#22C55E', fontWeight: 600 }}>LIVE</Typography>
          </Box>
        </Box>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem' }}>
          {msg.subtitle}
        </Typography>

        {/* Stage indicator strip */}
        <Box sx={{ display: 'flex', gap: 0.5, mt: 1.5 }}>
          {([1, 2, 3, 4] as Stage[]).map(s => (
            <Box
              key={s}
              component={motion.div}
              animate={{ scaleX: stage >= s ? 1 : 0.3, opacity: stage >= s ? 1 : 0.25 }}
              transition={{ duration: 0.4 }}
              sx={{
                flex: 1,
                height: 3,
                borderRadius: 2,
                background: stage >= s
                  ? 'linear-gradient(90deg,#F5A623,#FFD166)'
                  : 'rgba(255,255,255,0.08)',
                transformOrigin: 'left',
              }}
            />
          ))}
        </Box>
      </Box>

      <Divider sx={{ borderColor: 'rgba(245,166,35,0.1)', mb: 2 }} />

      {/* Cards */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
          </motion.div>
        ) : (
          <motion.div
            key={`stage-${stage}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {matches.map((match, idx) => (
              <MatchCard key={match.id} match={match} stage={stage} index={idx} onConnect={onConnect} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}
