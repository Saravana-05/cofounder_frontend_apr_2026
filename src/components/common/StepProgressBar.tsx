import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { motion } from 'framer-motion';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import TuneIcon from '@mui/icons-material/Tune';
import PsychologyIcon from '@mui/icons-material/Psychology';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import type { SvgIconComponent } from '@mui/icons-material';
import type { Stage } from '../../types';

interface Step {
  label: string;
  icon: SvgIconComponent;
}

const STEPS: Step[] = [
  { label: 'Import Profile', icon: LinkedInIcon },
  { label: 'Goals & Preferences', icon: TuneIcon },
  { label: 'SYNAPSE Test', icon: PsychologyIcon },
  { label: 'Your Matches', icon: EmojiEventsIcon },
];

interface Props {
  stage: Stage;
}

export default function StepProgressBar({ stage }: Props): React.ReactElement {
  useTheme();

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0,
        px: 2,
        py: 1.5,
      }}
    >
      {STEPS.map((step, idx) => {
        const stepNum = (idx + 1) as Stage;
        const isCompleted = stage > stepNum;
        const isActive = stage === stepNum;
        const Icon = step.icon;

        return (
          <React.Fragment key={idx}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 80 }}>
              <motion.div animate={{ scale: isActive ? 1.1 : 1 }} transition={{ duration: 0.3 }}>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isCompleted
                      ? 'linear-gradient(135deg, #F5A623, #FFD166)'
                      : isActive
                      ? 'linear-gradient(135deg, #1565C0, #4A90D9)'
                      : 'rgba(255,255,255,0.07)',
                    border: isActive
                      ? '2px solid #F5A623'
                      : isCompleted
                      ? '2px solid #F5A623'
                      : '2px solid rgba(255,255,255,0.15)',
                    boxShadow: isActive
                      ? '0 0 20px rgba(245,166,35,0.4)'
                      : isCompleted
                      ? '0 0 12px rgba(245,166,35,0.25)'
                      : 'none',
                    transition: 'all 0.3s ease',
                    cursor: 'default',
                  }}
                >
                  <Icon
                    sx={{
                      fontSize: 20,
                      color: isCompleted ? '#07111D' : isActive ? '#fff' : 'rgba(255,255,255,0.35)',
                    }}
                  />
                </Box>
              </motion.div>
              <Typography
                variant="caption"
                sx={{
                  mt: 0.75,
                  fontFamily: '"Sora", sans-serif',
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? '#F5A623' : isCompleted ? '#94A3B8' : 'rgba(255,255,255,0.3)',
                  fontSize: '0.68rem',
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                }}
              >
                {step.label}
              </Typography>
            </Box>

            {idx < STEPS.length - 1 && (
              <Box
                sx={{
                  flex: 1,
                  height: 2,
                  mx: 0.5,
                  mb: 2.5,
                  borderRadius: 1,
                  background: stage > stepNum
                    ? 'linear-gradient(90deg, #F5A623, #FFD166)'
                    : 'rgba(255,255,255,0.08)',
                  transition: 'background 0.5s ease',
                  maxWidth: 60,
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </Box>
  );
}
