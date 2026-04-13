import React, { useState } from 'react';
import {
  Box, Typography, Button, LinearProgress, Dialog,
  DialogTitle, DialogContent, DialogActions, Chip, Avatar,
} from '@mui/material';
import { motion } from 'framer-motion';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import ConnectWithoutContactIcon from '@mui/icons-material/ConnectWithoutContact';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import type { Match } from '../../types';

interface ScoreRowProps {
  label: string;
  value: number;
  color: string;
  delay: number;
}

function ScoreRow({ label, value, color, delay }: ScoreRowProps): React.ReactElement {
  return (
    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay }}>
      <Box sx={{ mb: 1.25 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
          <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>{label}</Typography>
          <Typography sx={{ fontSize: '0.78rem', color, fontWeight: 700 }}>{value.toFixed(0)}%</Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={value}
          sx={{ height: 6, '& .MuiLinearProgress-bar': { background: color, transition: 'transform 1s ease' } }}
        />
      </Box>
    </motion.div>
  );
}

interface MatchFinalCardProps {
  match: Match;
  index: number;
  onConnect: (match: Match) => void;
}

function MatchFinalCard({ match, index, onConnect }: MatchFinalCardProps): React.ReactElement {
  const rankColors = ['#F5A623', '#94A3B8', '#CD7F32'];
  const rankLabels = ['🥇 Best Match', '🥈 Second', '🥉 Third'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.15, duration: 0.5, type: 'spring', stiffness: 100 }}
    >
      <Box
        sx={{
          borderRadius: '18px',
          border: `1px solid ${index === 0 ? 'rgba(245,166,35,0.4)' : 'rgba(255,255,255,0.08)'}`,
          background: index === 0
            ? 'linear-gradient(135deg,rgba(245,166,35,0.06),rgba(13,27,42,0.95))'
            : 'rgba(13,27,42,0.9)',
          p: 3,
          mb: 2,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: index === 0 ? '0 8px 40px rgba(245,166,35,0.15)' : 'none',
        }}
      >
        {index === 0 && (
          <Box
            sx={{
              position: 'absolute', top: -20, right: -20,
              width: 120, height: 120, borderRadius: '50%',
              background: 'radial-gradient(circle,rgba(245,166,35,0.12),transparent)',
              pointerEvents: 'none',
            }}
          />
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Chip
            label={rankLabels[index] ?? `#${index + 1} Match`}
            size="small"
            sx={{
              fontSize: '0.7rem', fontWeight: 700,
              background: `${rankColors[index] ?? '#94A3B8'}22`,
              color: rankColors[index] ?? '#94A3B8',
              border: `1px solid ${rankColors[index] ?? '#94A3B8'}44`,
            }}
          />
          <Box
            sx={{
              textAlign: 'center',
              background: index === 0
                ? 'linear-gradient(135deg,rgba(245,166,35,0.2),rgba(255,209,102,0.1))'
                : 'rgba(255,255,255,0.06)',
              border: `1px solid ${index === 0 ? 'rgba(245,166,35,0.35)' : 'rgba(255,255,255,0.1)'}`,
              borderRadius: '12px', px: 2, py: 1,
            }}
          >
            <Typography
              sx={{
                fontFamily: '"Sora",sans-serif', fontWeight: 800,
                fontSize: '1.6rem', color: '#F5A623', lineHeight: 1,
              }}
            >
              {match.final_score.toFixed(0)}
            </Typography>
            <Typography sx={{ fontSize: '0.62rem', color: 'text.secondary', fontWeight: 500 }}>/ 100</Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2.5 }}>
          <Avatar
            sx={{
              width: 52, height: 52,
              background: `linear-gradient(135deg, ${match.avatar_color || '#1565C0'}, ${match.avatar_color || '#1565C0'}88)`,
              fontFamily: '"Sora",sans-serif', fontWeight: 700, fontSize: '1.1rem',
            }}
          >
            {match.avatar_initials}
          </Avatar>
          <Box>
            <Typography sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 700, fontSize: '1rem', color: 'text.primary' }}>
              {match.name}
            </Typography>
            <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>{match.role}</Typography>
            <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
              📍 {match.location} · {match.years_experience} yrs · {match.domain}
            </Typography>
          </Box>
        </Box>

        {/* Only show breakdown when not blurred (stage >= 3) */}
        {!match.is_blurred && (
          <Box sx={{ mb: 2.5 }}>
            <Typography
              sx={{
                fontFamily: '"Sora",sans-serif', fontWeight: 600, fontSize: '0.78rem',
                color: 'text.secondary', mb: 1.5, textTransform: 'uppercase', letterSpacing: '0.08em',
              }}
            >
              Compatibility Breakdown
            </Typography>
            <ScoreRow label="Vision Alignment"  value={match.vision_score}   color="#F5A623" delay={index * 0.15 + 0.3} />
            <ScoreRow label="Skills Fit"         value={match.skills_score}   color="#4A90D9" delay={index * 0.15 + 0.4} />
            <ScoreRow label="Working Style"      value={match.style_score}    color="#22C55E" delay={index * 0.15 + 0.5} />
            <ScoreRow label="⚡ SYNAPSE Score"   value={match.synapse_score}  color="#A78BFA" delay={index * 0.15 + 0.6} />
          </Box>
        )}

        {match.is_blurred && (
          <Box
            sx={{
              mb: 2.5, p: 2, borderRadius: '10px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px dashed rgba(255,255,255,0.1)',
              textAlign: 'center',
            }}
          >
            <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
              🔒 Complete the SYNAPSE assessment to unlock full compatibility breakdown
            </Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', mb: 2 }}>
          {(match.tags ?? []).map(t => (
            <Chip
              key={t}
              label={t}
              size="small"
              sx={{
                fontSize: '0.68rem', height: 20,
                background: 'rgba(255,255,255,0.06)',
                color: 'text.secondary',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
            />
          ))}
        </Box>

        <Button
          variant={index === 0 ? 'contained' : 'outlined'}
          color="primary"
          fullWidth
          startIcon={<ConnectWithoutContactIcon />}
          onClick={() => onConnect(match)}
          sx={{ py: 1.2 }}
        >
          Connect with {match.name.split(' ')[0]}
        </Button>
      </Box>
    </motion.div>
  );
}

interface Props {
  matches: Match[];
  synapseScore: number;   // current user's own SYNAPSE score (from MatchesResponse.user_synapse_score)
  onRestart: () => void;
}

export default function Stage4FinalMatches({ matches, synapseScore, onRestart }: Props): React.ReactElement {
  const [connectDialog, setConnectDialog] = useState<Match | null>(null);
  const [connected, setConnected] = useState<number[]>([]);

  const handleConnect = (match: Match): void => setConnectDialog(match);
  const confirmConnect = (): void => {
    if (connectDialog) setConnected(c => [...c, connectDialog.id]);
    setConnectDialog(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Box>
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
            <Box
              sx={{
                width: 40, height: 40, borderRadius: '10px',
                background: 'linear-gradient(135deg,rgba(245,166,35,0.2),rgba(255,209,102,0.1))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <EmojiEventsIcon sx={{ color: '#F5A623', fontSize: 22 }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 700, fontSize: '1.3rem' }}>
                Your Top Matches
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem' }}>
                Ranked by full compatibility including SYNAPSE
              </Typography>
            </Box>
          </Box>

          {synapseScore > 0 && (
            <Box
              sx={{
                p: 2, borderRadius: '12px', mt: 2,
                background: 'linear-gradient(135deg,rgba(245,166,35,0.08),rgba(21,101,192,0.08))',
                border: '1px solid rgba(245,166,35,0.2)',
                display: 'flex', alignItems: 'center', gap: 2,
              }}
            >
              <ElectricBoltIcon sx={{ color: '#F5A623', fontSize: 28 }} />
              <Box>
                <Typography sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 700, fontSize: '0.9rem', color: 'text.primary' }}>
                  Your SYNAPSE Score:{' '}
                  <span style={{ color: '#F5A623' }}>{synapseScore.toFixed(1)}/100</span>
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                  Psychometric compatibility analysis complete
                </Typography>
              </Box>
            </Box>
          )}
        </Box>

        {matches.slice(0, 5).map((match, idx) => (
          <Box key={match.id} sx={{ position: 'relative' }}>
            {connected.includes(match.id) && (
              <Box
                sx={{
                  position: 'absolute', top: 12, left: 12, zIndex: 10,
                  display: 'flex', alignItems: 'center', gap: 0.5,
                  background: 'rgba(34,197,94,0.15)',
                  border: '1px solid rgba(34,197,94,0.35)',
                  borderRadius: '8px', px: 1, py: 0.5,
                }}
              >
                <CheckCircleIcon sx={{ color: '#22C55E', fontSize: 14 }} />
                <Typography sx={{ fontSize: '0.68rem', color: '#22C55E', fontWeight: 600 }}>
                  Connected
                </Typography>
              </Box>
            )}
            <MatchFinalCard match={match} index={idx} onConnect={handleConnect} />
          </Box>
        ))}

        <Button
          variant="outlined"
          color="primary"
          fullWidth
          onClick={onRestart}
          sx={{ mt: 1, py: 1.25 }}
        >
          Start Over / Update Profile
        </Button>
      </Box>

      <Dialog
        open={Boolean(connectDialog)}
        onClose={() => setConnectDialog(null)}
        PaperProps={{
          sx: {
            borderRadius: '18px',
            background: '#0D1B2A',
            border: '1px solid rgba(245,166,35,0.2)',
            minWidth: 340,
          },
        }}
      >
        <DialogTitle sx={{ fontFamily: '"Sora",sans-serif', fontWeight: 700 }}>
          Connect Request
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>
            Send a connection request to{' '}
            <strong style={{ color: '#F5A623' }}>{connectDialog?.name}</strong>?
            They'll be notified and can choose to accept.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button onClick={() => setConnectDialog(null)} variant="outlined" color="primary">
            Cancel
          </Button>
          <Button
            onClick={confirmConnect}
            variant="contained"
            color="primary"
            startIcon={<ConnectWithoutContactIcon />}
          >
            Send Request
          </Button>
        </DialogActions>
      </Dialog>
    </motion.div>
  );
}