import React, { useState } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme/theme';
import MainLayout from './components/common/MainLayout';
import AuthScreen from './components/common/AuthScreen';

export default function App(): React.ReactElement {
  const [authed, setAuthed] = useState<boolean>(
    () => !!localStorage.getItem('token')
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {authed
        ? <MainLayout />
        : <AuthScreen onAuth={() => setAuthed(true)} />}
    </ThemeProvider>
  );
}
