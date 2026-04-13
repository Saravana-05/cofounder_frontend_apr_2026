import React from 'react';
import { Box, Typography, Grid, Container, Button, Avatar } from '@mui/material';
import { AnimatePresence } from 'framer-motion';
import { useAppState } from '../../hooks/useAppState';
import StepProgressBar from './StepProgressBar';
import MatchesPanel from '../matches/MatchesPanel';
import Stage1LinkedInImport from '../stages/Stage1LinkedInImport';
import Stage2Preferences from '../stages/Stage2Preferences';
import Stage3Synapse from '../stages/Stage3Synapse';
import Stage4FinalMatches from '../stages/Stage4FinalMatches';
import type { Match } from '../../types';

export default function MainLayout(): React.ReactElement {
  const {
    stage, setStage,
    profile,
    setProfile,
    setPreferences,
    synapseScore, setSynapseScore,
    matches,
    loading,
    resetAll,
  } = useAppState();

  const handleStage1Complete = (): void => setStage(2);
  const handleStage2Complete = (): void => setStage(3);
  const handleStage3Complete = (score: number): void => {
    setSynapseScore(score);
    setStage(4, score);
  };

  const handleRestart = (): void => {
    resetAll();
    localStorage.removeItem('token');
    window.location.reload();
  };

  const handleConnect = (match: Match): void => {
    console.log('Connecting with', match.name);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background:
          'radial-gradient(ellipse at 10% 0%, rgba(21,101,192,0.12) 0%, transparent 55%), radial-gradient(ellipse at 90% 100%, rgba(245,166,35,0.08) 0%, transparent 55%), #07111D',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'fixed',
          inset: 0,
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.018'%3E%3Ccircle cx='1' cy='1' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          pointerEvents: 'none',
          zIndex: 0,
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          background: 'rgba(7,17,29,0.85)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(245,166,35,0.1)',
        }}
      >
        <Container maxWidth="xl">
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{
                width: 36, height: 36, borderRadius: '10px',
                background: 'linear-gradient(135deg, #1565C0, #4A90D9)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.1rem', boxShadow: '0 2px 12px rgba(21,101,192,0.4)',
              }}>∞</Box>
              <Box>
                <Typography sx={{ fontFamily: '"Sora", sans-serif', fontWeight: 700, fontSize: '1rem', color: 'text.primary', lineHeight: 1.1 }}>
                  Cofounders<span style={{ color: '#F5A623' }}> Matrimony</span>
                </Typography>
                <Typography sx={{ fontSize: '0.62rem', color: 'text.secondary', letterSpacing: '0.1em' }}>
                  STARTUP MATCHMAKING
                </Typography>
              </Box>
            </Box>

            <StepProgressBar stage={stage} />

            <Box sx={{ minWidth: 160, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1.5 }}>
              {profile?.full_name ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Avatar sx={{ width: 28, height: 28, fontSize: '0.75rem', background: 'linear-gradient(135deg, #1565C0, #4A90D9)' }}>
                    {profile.full_name.charAt(0).toUpperCase()}
                  </Avatar>
                  <Typography sx={{ fontSize: '0.78rem', color: 'text.primary', fontWeight: 600 }}>
                    {profile.full_name.split(' ')[0]}
                  </Typography>
                </Box>
              ) : (
                <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                  {matches.length} potential matches
                </Typography>
              )}
              <Button
                size="small"
                onClick={handleRestart}
                sx={{
                  fontSize: '0.68rem', color: 'text.secondary', minWidth: 0, px: 1, py: 0.5,
                  border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px',
                  '&:hover': { color: '#F5A623', borderColor: 'rgba(245,166,35,0.3)' },
                }}
              >
                Logout
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 1, py: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} lg={7}>
            <Box sx={{
              borderRadius: '20px', border: '1px solid rgba(245,166,35,0.1)',
              background: 'rgba(13,27,42,0.7)', backdropFilter: 'blur(12px)',
              p: { xs: 2.5, md: 4 }, minHeight: 'calc(100vh - 200px)',
            }}>
              <AnimatePresence mode="wait">
                {stage === 1 && <Stage1LinkedInImport key="stage1" onComplete={handleStage1Complete} setProfile={setProfile} />}
                {stage === 2 && <Stage2Preferences key="stage2" onComplete={handleStage2Complete} setPreferences={setPreferences} />}
                {stage === 3 && <Stage3Synapse key="stage3" onComplete={handleStage3Complete} setSynapseScore={setSynapseScore} />}
                {stage === 4 && <Stage4FinalMatches key="stage4" matches={matches} synapseScore={synapseScore} onRestart={handleRestart} />}
              </AnimatePresence>
            </Box>
          </Grid>
          <Grid item xs={12} lg={5}>
            <Box sx={{
              p: 2.5, borderRadius: '20px', border: '1px solid rgba(255,255,255,0.06)',
              background: 'rgba(13,27,42,0.5)', backdropFilter: 'blur(8px)',
            }}>
              <MatchesPanel matches={matches} stage={stage} loading={loading} onConnect={handleConnect} />
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}

