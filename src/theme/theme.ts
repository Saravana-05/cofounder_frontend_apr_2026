import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#F5A623',
      light: '#FFD166',
      dark: '#C77D00',
      contrastText: '#0D1B2A',
    },
    secondary: {
      main: '#1565C0',
      light: '#4A90D9',
      dark: '#003c8f',
      contrastText: '#ffffff',
    },
    background: {
      default: '#07111D',
      paper: '#0D1B2A',
    },
    text: {
      primary: '#F0F4F8',
      secondary: '#94A3B8',
    },
    divider: 'rgba(245,166,35,0.15)',
    success: { main: '#22C55E' },
    error: { main: '#EF4444' },
  },
  typography: {
    fontFamily: '"DM Sans", sans-serif',
    h1: { fontFamily: '"Sora", sans-serif', fontWeight: 800 },
    h2: { fontFamily: '"Sora", sans-serif', fontWeight: 700 },
    h3: { fontFamily: '"Sora", sans-serif', fontWeight: 700 },
    h4: { fontFamily: '"Sora", sans-serif', fontWeight: 600 },
    h5: { fontFamily: '"Sora", sans-serif', fontWeight: 600 },
    h6: { fontFamily: '"Sora", sans-serif', fontWeight: 600 },
    button: { fontFamily: '"Sora", sans-serif', fontWeight: 600, letterSpacing: '0.02em' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          textTransform: 'none',
          padding: '10px 24px',
          fontSize: '0.9375rem',
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #F5A623 0%, #FFD166 100%)',
          color: '#07111D',
          boxShadow: '0 4px 20px rgba(245,166,35,0.35)',
          '&:hover': {
            background: 'linear-gradient(135deg, #FFD166 0%, #F5A623 100%)',
            boxShadow: '0 6px 28px rgba(245,166,35,0.50)',
          },
        },
        outlinedPrimary: {
          borderColor: '#F5A623',
          color: '#F5A623',
          '&:hover': { background: 'rgba(245,166,35,0.08)' },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            background: 'rgba(255,255,255,0.04)',
            '& fieldset': { borderColor: 'rgba(245,166,35,0.2)' },
            '&:hover fieldset': { borderColor: 'rgba(245,166,35,0.5)' },
            '&.Mui-focused fieldset': { borderColor: '#F5A623' },
          },
          '& .MuiInputLabel-root.Mui-focused': { color: '#F5A623' },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          background: 'rgba(255,255,255,0.04)',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(245,166,35,0.2)' },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(245,166,35,0.5)' },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#F5A623' },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontFamily: '"DM Sans", sans-serif', fontWeight: 500 },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          background: 'rgba(13,27,42,0.85)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(245,166,35,0.1)',
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 6, height: 6, background: 'rgba(255,255,255,0.08)' },
        bar: { borderRadius: 6 },
      },
    },
  },
});

export default theme;
